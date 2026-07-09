

import { useState } from 'react'
import Sidebar from './Sidebar'
import { MenuIcon } from 'lucide-react'
import { Outlet, useLocation } from 'react-router'

const pagesTitles: Record<string, string>={
    "dashboard":"Dashboard",
    "accounts":"Social Accounts",
    "/schedule":"Post Scheduler",
    "/ai-composer":"AI Composer",
}
const Layout = () => {
    const location=useLocation()
    const title=pagesTitles[location.pathname]||"SocialAi"
    const [isMobileMenuOpen,SetISMobileMenuOpen]=useState(false)
  return (
    <div className='flex h-screen bg-slate-50'>
        {/* Modile Overlay  */}
    
{
    isMobileMenuOpen&&<div className='fixed inset-0 bg-slate-900/50 z-40 md:hidden'
    onClick={()=>SetISMobileMenuOpen(false)}/>
}

      <Sidebar isOpen={isMobileMenuOpen} setIsOpen={SetISMobileMenuOpen}/>

   <div className="flex flex-1 flex-col overflow-hidden">
        {/* top bar  */}
        <header className='h-16 bg-white border-b border-slate-200 flex items-center px-4 md:px-8 gap-4'>
             <button className='md:hidden p-2 -ml-2 text-slate-500' onClick={()=>SetISMobileMenuOpen(true)}>
                <MenuIcon className='size-6'/>
             </button>
             <div>
                <h1 className='text-slate-900 '>{title}</h1>
                <p>Manage and automate your social </p>
             </div>
        </header>
        <main className='flex-1 overflow-auto p-4 sm:p-6 md:p-8 xl:p-12'>
          <Outlet/>
        </main>
      </div>
    </div>
  )
}

export default Layout
