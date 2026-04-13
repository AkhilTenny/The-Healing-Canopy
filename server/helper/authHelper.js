const OtpModel = require('../models/Otp');
const fastTwoSmsApiKey = process.env.FAST_TWO_SMS_API_KEY;
const axios = require("axios");
const path = require('path')

const winston = require("winston");
const { combine,timestamp,json,errors} = winston.format;
const DailyRotateFile = require('winston-daily-rotate-file');

const logger = winston.createLogger({
    level:"info",
    format:combine(timestamp(),errors({stack:true}),json()),
    transports:[
        new DailyRotateFile({
            filename:path.join("log/auth-%DATE%.log"),
            datePattern:'DD-MM-YYYY',
            zippedArchive:true,
            maxFiles: '7d'
        })
    ],

    exceptionHandlers:[
        new DailyRotateFile({
            filename:"log/exceptions/exceptionAuth-%DATE%.log",
            datePattern:'DD-MM-YYYY',
            zippedArchive:true,
            maxFiles: '7d'
        })
    ],

    metadata:{service:"auth route service"}
})

const sentOtp = async (phoneNo)=>{
  phoneNo = phoneNo.toString();
  try{

    //create and save the opt with the PhoneNo
    const otp = Math.floor( 1000 + Math.random() * 9000).toString();
    await OtpModel.create({phoneNo,otp});
    
    const headers = {
      "authorization":fastTwoSmsApiKey,
      "Content-Type":"application/json"
    }
    const body = {
      
        "route" : "otp",
        "variables_values" : otp,
        "numbers" : phoneNo,
    }
    const response = await axios.post("https://www.fast2sms.com/dev/bulkV2",body,{headers});
    
    return response.data;


  }catch(err){
    logger.error(`error occured while senting otp to the customer number ${phoneNo}`,{error:err});
    throw new Error("Error senting Otp to the number");
  }


    
}

const verifyOtp = async (Rotp,RphoneNo)=>{

    const phoneNo = RphoneNo.toString();
    const otp = Rotp.toString();

    try{
      const foundedOtp = await OtpModel.findOne({
        phoneNo:phoneNo,
        otp:otp
      })
      console.log("founted otp:::",foundedOtp)
      if(foundedOtp){
        return({message:"OTP verified succesfully",success:true})
      }else{
        throw new Error("Invalid OTP ")
      }

    }catch(err){

      logger.error(`error occured while verifing otp ${phoneNo}`,{error:err});

      throw new Error("Invalid OTP ")

    }



   
}
  


module.exports = {
  sentOtp,
  verifyOtp

}
