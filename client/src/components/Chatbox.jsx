import React, { useEffect, useRef, useState } from 'react'
import { assets } from '../assets/assets';
import { useAppContext } from '../context/AppContext'
import Message from './Message';

const Chatbox = () => {

  const containerRef = useRef(null);

  const { selectedChat, setSelectedChat, navigate, setIsMenuOpen, theme } = useAppContext();

  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const[prompt,setPrompt]=useState("");
  const[option,setOption]=useState("text");
  const [isPublished, setIsPublished] = useState(false);

  const onSubmit=async(e)=>{
    e.preventDefault();
  }

  useEffect(() => {
    if (selectedChat) {
      setMessages(selectedChat.messages)
    }
  }, [selectedChat])

  useEffect(()=>{
    if(containerRef.current){
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  },[messages])

  return (
    <div className='flex flex-1 flex-col justify-center items-center m-0 md:m-10 xl:mx-30 max-md:mt-14 2xl:pr-40'>
      {/*chat messages */}
      <div ref={containerRef} className='flex flex-col flex-1 w-full max-w-2xl mx-auto bg-transparent overflow-y-auto py-6 px-2 md:px-0 gap-2'>
        {messages.length === 0 && (
          <div className='flex flex-col justify-center items-center gap-2 text-primary h-full'>
            <img src={theme === 'dark' ? assets.logo_full : assets.logo_full_dark} alt="" className='w-full  max-w-56 sm:max-w-68' />
            <p className='mt-5 text-4xl sm:text-6xl text-center text-gray-400 dark:text-white'>Ask me anything</p>
          </div>
        )}
        {messages.map((message, index) => (
          <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
            <Message message={message} />

            {/*loading indicator */}
            {loading && <div className='loader flex items-center gap-1.5'>
              <div className='w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animated-bounce'></div>
              <div className='w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animated-bounce'></div>
              <div className='w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animated-bounce'></div>
            </div>}
          </div>
        ))}
      </div>

      {option==='image' && (
        <label className='inline-flex items-center gap-2 mb-3 text-sm mx-auto'>
          <p className='text-xs'>Publish Generated Image to comunity</p>
          <input type="checkbox" className='cursor-pointer' checked={isPublished} onChange={(e)=>setIsPublished(e.target.checked)}/>
        </label>
      )}
      {/*input box */}
      <form className='bg-primary/20 dark:bg-[#583c79]/30 border border-primary dark:border-[#80609f]/30 rounded-full w-full p-3 pl-4 max-auto flex gap-4 items-center' onSubmit={onSubmit}>
        <select onChange={(e)=>setOption(e.target.value)} value={option} className='text-sm pl-3 pr-2 outline-none'>
          <option className='dark:bg-purple-900' value="text">Text</option>
          <option className='dark:bg-purple-900' value="image">Image</option>
        </select>
        <input onChange={(e)=>setPrompt(e.target.value)} value={prompt} type="text" placeholder='Type your prompt here ...' className='flex-1 w-full text-sm outline-none' required />
        <button disabled={loading}>
          <img src={loading? assets.stop_icon:assets.send_icon} className='w-8 cursor-pointer' alt="" />
        </button>
      </form>
    </div>
  )
}

export default Chatbox