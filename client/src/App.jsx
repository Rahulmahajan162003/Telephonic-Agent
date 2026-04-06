import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [status, setStatus] = useState('idle'); // idle, calling, active, ended, error
  const [error, setError] = useState(null);
  const [callDuration, setCallDuration] = useState(0);

  useEffect(() => {
    let timer;
    if (status === 'active') {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else if (status !== 'active') {
      clearInterval(timer);
    }
    return () => clearInterval(timer);
  }, [status]);

  const handleCall = async () => {
    if (!phoneNumber) {
      setError('Please enter a valid phone number.');
      return;
    }

    try {
      setStatus('calling');
      setError(null);
      setCallDuration(0);

      const response = await fetch('http://localhost:5000/call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber }),
      });

      const data = await response.json();

      if (data.success) {
        setStatus('active');
        console.log('Call SID:', data.callSid);
      } else {
        setStatus('error');
        setError(data.error || 'Failed to initiate call.');
      }
    } catch (err) {
      console.error('API Error:', err);
      setStatus('error');
      setError('Connection error: Make sure the server is running.');
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center justify-center min-h-screen w-full px-4">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 blur-[100px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 blur-[100px] rounded-full animate-pulse delay-1000"></div>

      {/* Main Glassmorphic Card */}
      <div className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl transition-all duration-500 hover:border-white/30">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
            Aura Voice
          </h1>
          <p className="text-gray-400">AI Sales Calling Assistant</p>
        </div>

        {/* Status Indicator */}
        <div className="flex justify-center mb-10">
          <div className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-all duration-700 ${
            status === 'active' ? 'bg-green-500/10 scale-110' : 
            status === 'calling' ? 'bg-blue-500/10 animate-pulse' : 'bg-gray-100/5'
          }`}>
            {status === 'active' && (
              <div className="absolute inset-0 flex items-center justify-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-1.5 bg-green-400 rounded-full animate-wave" style={{ animationDelay: `${i * 0.1}s`, height: '20px' }}></div>
                ))}
              </div>
            )}
            <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500 border ${
              status === 'active' ? 'border-green-400/50 bg-green-500/20' : 
              status === 'calling' ? 'border-blue-400/50 bg-blue-500/20' : 'border-white/10 scale-90'
            }`}>
              <svg xmlns="http://www.w3.org/2000/svg" className={`w-10 h-10 transition-all ${status === 'active' || status === 'calling' ? 'text-white scale-110' : 'text-gray-500'}`} viewBox="0 0 24 24" fill="currentColor">
                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Input & Action */}
        <div className="space-y-6">
          {status === 'active' ? (
            <div className="text-center">
              <span className="text-6xl font-mono text-white/90 drop-shadow-sm">{formatDuration(callDuration)}</span>
              <p className="text-green-400 mt-2 font-medium">In Call</p>
              <button 
                onClick={() => setStatus('idle')}
                className="mt-8 w-full py-4 bg-red-500/20 border border-red-500/30 text-red-100 rounded-2xl font-bold hover:bg-red-500/30 transition-all duration-300"
              >
                End Call
              </button>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 ml-1">Phone Number</label>
                <input 
                  type="text" 
                  placeholder="+1 234 567 8900"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  disabled={status === 'calling'}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                />
              </div>

              <button 
                onClick={handleCall}
                disabled={status === 'calling'}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl font-bold text-lg shadow-lg hover:from-blue-600 hover:to-indigo-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale"
              >
                {status === 'calling' ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Initiating Call...
                  </span>
                ) : 'Call Now'}
              </button>
              
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm flex items-start gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {error}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes wave {
          0%, 100% { height: 10px; }
          50% { height: 35px; }
        }
        .animate-wave {
          animation: wave 1s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default App;
