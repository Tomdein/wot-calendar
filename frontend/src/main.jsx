import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

import { store } from './store/store'
import { Provider } from 'react-redux'

// Apply Tailwind classes directly to the body element
document.body.className = 'bg-gray-900 text-white min-h-screen overflow-x-hidden'

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <Provider store={store}>
            {/* https://stackoverflow.com/questions/44679794/position-fixed-on-chrome-mobile-causing-element-to-move-on-scroll-up-down#:~:text=%3Cmeta%20name%3D%22viewport%22%20content%3D%22minimum%2Dscale%3D1%22/%3E */}
            <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1" />
            <App />
        </Provider>
    </React.StrictMode>,
)