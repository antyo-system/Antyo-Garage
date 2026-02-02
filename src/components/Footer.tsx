import React from 'react'

export default function Footer(){
  return (
    <footer className="bg-white border-t">
      <div className="container mx-auto p-4 text-center text-sm text-gray-500">© {new Date().getFullYear()} IA Garage Carwash</div>
    </footer>
  )
}
