import { useState, useEffect } from 'react'
import send from './assets/send.png'
import Alert from '@mui/material/Alert'


function App() {
  const [formdata, setFormdata] = useState({
    name:"",
    email:"",
    message:""
  })
    const [stat,setStat] =useState(null)
   

    useEffect(()=>{
   const iD= setTimeout(()=>setStat(null),5000)
    return ()=>  clearTimeout(iD)
  }
   ,[stat])
  function formchange(e){
   setFormdata((prev)=>({...prev, [e.target.name]:e.target.value}))
  }

  function submit(e){
    e.preventDefault()
   

    if(formdata.email.includes('@')&& formdata.email.includes(".com") && formdata.message){
    setStat(true)
    setFormdata({name:"",email:"", message:""})
    }
    else{
   setStat(false)
    }
   
  }

  return (
    <div className=' w-[100%] min-h-[100vh] bg-[#00000037]  p-3 flex flex-col justify-center items-center '>
      <h1 className='text-5xl'>Contact Us  </h1>
      <br />
      
     <form onSubmit={submit} >
      
      <input type='text' value={formdata.name} name='name' onChange={formchange} placeholder='Full Name...'  className='w-[300px] lg:w-[400px] my-3 rounded-[10px] bg-white  h-10 p-2 outline-2 outline-double outline-blue-500 focus:ring-green-400 focus:ring-2 focus:outline-none' required />
      <br />

      <input type='email' name='email' value={formdata.email}
      placeholder='Enter email' onChange={formchange}  className='w-[300px] lg:w-[400px] rounded-[10px] h-10 p-2 bg-white outline-2 outline-double outline-blue-500 focus:ring-green-400 focus:ring-2 focus:outline-none' required /><br />
      
      <textarea name='message'  rows={4} value={formdata.message} onChange={formchange} placeholder='Send message' className='w-[300px] lg:w-[400px] my-3  bg-white p-2 outline-2  outline-double outline-blue-500 focus:ring-green-400 focus:ring-2 focus:outline-none' />

 
      <br />
      <button type='submit' className='w-[300px] lg:w-[400px] bg-blue-600 text-2xl text-white p-4 rounded-2xl hover:bg-blue-700 transition-colors duration-1000 cursor-pointer'>Send messgae <img src={send} className='float-end'/></button><br />
      <br />
     
     </form>
      { stat ==true &&(  <Alert variant="filled" severity ="success"> Message summitted sucessfully</Alert>)}
      {stat == false &&(
        <Alert variant="filled" severity ="error">Check  your email and enter message</Alert>)}
     </div>
    
  )

}

export default App
