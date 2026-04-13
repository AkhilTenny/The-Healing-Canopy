import React from 'react'
import { Slab } from 'react-loading-indicators'
function Loading() {
  return (
    <div>
      <div className="flex justify-center items-center h-screen w-fill">
        <Slab color="#ff1232" size="large" text="Please wait..." textColor="#000000" />
      </div>
    </div>
  )
}

export default Loading
