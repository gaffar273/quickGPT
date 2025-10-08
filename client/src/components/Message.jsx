import React, { useEffect } from 'react';
import { assets } from '../assets/assets';
import moment from 'moment';
import Markdown from 'react-markdown'
import Prism from 'prismjs';
const Message = ({ message }) => {

  useEffect(() => {
    Prism.highlightAll();
  },[message.content])

  return (
    <div>
      {message.role === "user" ? (
        <div className='flex items-start flex-end my-4 gap-2'>
          <div className='flex flex-col gap-2 bg-slate-50 dark:bg-[#57317c]/30 border border-[#80609F]/20 dark:border-[#80609F]/15 p-3 rounded-lg max-w-2xl'>
            <p className='text-sm dark:text-primary'>{message.content}</p>
            <span className='text-xs text-gray-400 dark:text-[#b1a6c0]'>{moment(message.timestamp).fromNow()}</span>
          </div>
          <img src={assets.user_icon} alt="" className='w-8 rounded-full'/>
        </div>
      ) : (
        <div className='inline-flex flex-col gap-2 p-2 px-4 max-w-2xl bg-primary/20 dark:bg-[#57317c]/30 border border-[#80609F]/30 rounded-md my-4'>
          {message.isImage ? (
            <div className='relative group'>
              <img src={message.content} alt="" className='w-full max-w-md mt-2 rounded-md' />
              <a
                href={message.content}
                download={`image_${moment(message.timestamp).fromNow()}.jpg`}
                className='absolute top-2 right-2 bg-white/80 dark:bg-black/80 p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer'
                title='Download image'
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className='w-5 h-5 text-gray-700 dark:text-white'>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" />
                </svg>
              </a>
            </div>
          ) : (
            <div className='text-sm dark:text-primary reset-tw'><Markdown>{message.content}</Markdown></div>
          )}
          <span className='text-xs text-gray-400 dark:text-[#b1a6c0]'>{moment(message.timestamp).fromNow()}</span>
        </div>
      )}
    </div>
  );
};

export default Message;