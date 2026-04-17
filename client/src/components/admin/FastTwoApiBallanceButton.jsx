import React, { useState } from 'react'
import { useAdminApi } from '@/actions/adminApi'
import { Button } from "@/components/ui/button"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

function FastTwoApiBallanceButton() {
  const [data, setdata] = useState({
    ballance: null,
    smsCount: null
  });
  const { fastTwoApiWalletBallance } = useAdminApi();

  async function getWalletBallance() {
    try {
      const response = await fastTwoApiWalletBallance();
      setdata(response)

    } catch (err) {

    }
  }
  return (


    <Dialog>
      <form>
        <DialogTrigger

          asChild
        >
          <button
            onClick={getWalletBallance}
            className="p-6 bg-white hover:bg-gray-300 rounded-lg w-full hover:scale-110 transition-transform duration-300 shadow-md hover:shadow-lg transition-shadow duration-200"

          >
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Fast2Api Balance</h2>
            <p className="text-gray-600">Check your Fast2Api wallet balence</p>
          </button>

        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Fast2Api Account Ballance</DialogTitle>
            <DialogDescription>
              Fast2Api service is used to sent opt messages to customers to cofirm there phone number
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <h1>Ballance: {data.ballance ? <>&#8377;{data.ballance}</> : ("Loading...")}</h1>
              <h1>SMS count: {data.smsCount ? <>{data.smsCount}</> : ("Loading...")}</h1>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>



  )
}

export default FastTwoApiBallanceButton