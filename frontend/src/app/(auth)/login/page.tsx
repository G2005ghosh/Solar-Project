"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sun, CheckCircle2, ChevronLeft, User, Wrench, Building } from "lucide-react";

export default function ProgressiveLogin() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const router = useRouter();

  const handleNext = () => setStep((s) => s + 1);
  const handleBack = () => setStep((s) => s - 1);
  
  const finishLogin = () => {
    setStep(5);
    setTimeout(() => {
      if (role === 'Customer') router.push('/portal');
      else if (role === 'Installer') router.push('/installer');
      else router.push('/business');
    }, 2000);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const pastedData = value.slice(0, 6).split("");
      const newOtp = [...otp];
      pastedData.forEach((char, i) => {
        if (index + i < 6) newOtp[index + i] = char;
      });
      setOtp(newOtp);
      const nextIndex = Math.min(index + pastedData.length, 5);
      document.getElementById(`otp-${nextIndex}`)?.focus();
      return;
    }
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const slideVars = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center">
      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-0" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md relative z-10 glass border-black/10 rounded-3xl overflow-hidden shadow-2xl p-8"
      >
        <div className="flex justify-between items-center mb-10">
          {step > 1 && step < 5 ? (
            <button onClick={handleBack} className="text-slate-600 hover:text-slate-900 transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
          ) : <div className="w-5" />}
          
          <Sun className="w-8 h-8 text-[#2563eb]" />
          
          <div className="text-sm font-medium text-slate-500">
            {step < 5 ? `Step ${step} of 4` : ''}
          </div>
        </div>

        <div className="relative min-h-[300px]">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" {...slideVars} transition={{duration: 0.3}} className="absolute inset-0 flex flex-col">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome to SolarX</h2>
                <p className="text-slate-600 mb-8">How would you like to continue?</p>
                
                <div className="space-y-3">
                  <button onClick={() => { setRole("Customer"); handleNext(); }} className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 text-slate-900 transition-shadow hover:shadow-md text-left group">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors"><User className="w-5 h-5"/></div>
                    <div><div className="font-semibold text-slate-900">Customer</div><div className="text-xs text-slate-500">Manage my solar system</div></div>
                  </button>
                  <button onClick={() => { setRole("Installer"); handleNext(); }} className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 text-slate-900 transition-shadow hover:shadow-md text-left group">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors"><Wrench className="w-5 h-5"/></div>
                    <div><div className="font-semibold text-slate-900">Installer</div><div className="text-xs text-slate-500">Manage field projects</div></div>
                  </button>
                  <button onClick={() => { setRole("Business"); handleNext(); }} className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 text-slate-900 transition-shadow hover:shadow-md text-left group">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors"><Building className="w-5 h-5"/></div>
                    <div><div className="font-semibold text-slate-900">Business Admin</div><div className="text-xs text-slate-500">Sales & operations hub</div></div>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" {...slideVars} transition={{duration: 0.3}} className="absolute inset-0 flex flex-col">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Enter your email</h2>
                <p className="text-slate-600 mb-8">We'll send you a verification code.</p>
                <Input type="email" placeholder="name@example.com" className="bg-white border-slate-200 text-slate-900 h-14 rounded-2xl mb-auto px-4 focus-visible:ring-[#2563eb] focus-visible:ring-offset-0 focus-visible:border-[#2563eb]" />
                <Button onClick={handleNext} className="w-full h-12 rounded-2xl bg-[#2563eb] hover:bg-blue-700 text-white font-medium text-[15px] shadow-sm">Continue</Button>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" {...slideVars} transition={{duration: 0.3}} className="absolute inset-0 flex flex-col">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Check your email</h2>
                <p className="text-[#596983] mb-8 text-[15px]">Enter the 6-digit code we sent you.</p>
                <div className="flex gap-2.5 justify-between mb-auto">
                  {otp.map((digit, i) => (
                    <Input 
                      key={i} 
                      id={`otp-${i}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      className="w-12 h-14 text-center text-xl font-medium bg-white border-slate-200 text-slate-900 rounded-[14px] shadow-sm focus-visible:ring-4 focus-visible:ring-[#2563eb]/20 focus-visible:border-[#2563eb] transition-all p-0" 
                    />
                  ))}
                </div>
                <Button onClick={handleNext} className="w-full h-12 rounded-2xl bg-[#2563eb] hover:bg-blue-700 text-white font-medium text-[15px] shadow-sm">Verify Code</Button>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step4" {...slideVars} transition={{duration: 0.3}} className="absolute inset-0 flex flex-col">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Complete Profile</h2>
                <p className="text-slate-600 mb-8">Just a few more details.</p>
                <div className="space-y-4 mb-auto">
                  <Input placeholder="Full Name" className="bg-white border-slate-200 text-slate-900 h-14 rounded-2xl px-4 focus-visible:ring-[#2563eb] focus-visible:border-[#2563eb]" />
                  <Input type="password" placeholder="Create Password" className="bg-white border-slate-200 text-slate-900 h-14 rounded-2xl px-4 focus-visible:ring-[#2563eb] focus-visible:border-[#2563eb]" />
                </div>
                <Button onClick={finishLogin} className="w-full h-12 rounded-2xl bg-[#2563eb] hover:bg-blue-700 text-white font-medium text-[15px] shadow-sm">Complete Setup</Button>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div key="step5" {...slideVars} transition={{duration: 0.3}} className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <motion.div 
                  initial={{ scale: 0 }} 
                  animate={{ scale: 1 }} 
                  transition={{ type: "spring", bounce: 0.5 }}
                >
                  <CheckCircle2 className="w-20 h-20 text-[#2563eb] mb-6" />
                </motion.div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">You're all set!</h2>
                <p className="text-slate-600">Redirecting to your dashboard...</p>
                <div className="mt-8 w-48 h-1 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }} 
                    animate={{ width: "100%" }} 
                    transition={{ duration: 1.5 }}
                    className="h-full bg-[#2563eb]"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
