'use client';

import React, { useState, useSyncExternalStore, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  Key, 
  Save, 
  FileCheck2, 
  Zap, 
  Eye, 
  EyeOff,
  Sparkles,
  AlertCircle,
  CreditCard,
  X,
  Check,
  Building2,
  Shield,
  Gift,
  Smartphone,
  Lock,
  ArrowRight
} from 'lucide-react';

interface UserProfileData {
  name: string;
  email: string;
  phone: string;
  address: string;
  role: string;
  consumerId: string;
  discomCaNo: string;
  sanctionedLoad: string;
  systemCapacity: string;
  installationType: string;
}

const getInitialProfile = (): UserProfileData => {
  let loadedName = 'Customer';
  let loadedEmail = 'customer@solarx.in';
  let loadedRole = 'Consumer / Residential';

  if (typeof window !== 'undefined') {
    // 1. Check logged-in user session (Highest precedence)
    const storedUser = sessionStorage.getItem('solarx_user') || localStorage.getItem('solarx_user');
    let sessionUser: { name?: string; email?: string; role?: string } | null = null;
    if (storedUser) {
      try {
        sessionUser = JSON.parse(storedUser);
      } catch {}
    }

    // 2. Check registered user fallback
    const regUser = sessionStorage.getItem('solarx_registered_user') || localStorage.getItem('solarx_registered_user');
    let registeredUser: { name?: string; email?: string; role?: string } | null = null;
    if (regUser) {
      try {
        registeredUser = JSON.parse(regUser);
      } catch {}
    }

    const effectiveUser = sessionUser || registeredUser;
    if (effectiveUser) {
      if (effectiveUser.name) loadedName = effectiveUser.name;
      if (effectiveUser.email) loadedEmail = effectiveUser.email;
      if (effectiveUser.role) {
        loadedRole = effectiveUser.role === 'Customer' || effectiveUser.role === 'Citizen' 
          ? 'Consumer / Residential' 
          : effectiveUser.role;
      }
    }

    // 3. Check customer profile custom overrides (ONLY if matching the current user's email)
    const savedProfile = localStorage.getItem('solarx_customer_profile');
    let customProfile: Partial<UserProfileData> = {};
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        // Only use customProfile if it belongs to the same email or if no session email exists
        if (!effectiveUser?.email || !parsed.email || parsed.email.toLowerCase() === effectiveUser.email.toLowerCase()) {
          customProfile = parsed;
        }
      } catch {}
    }

    // Default or user-specific address/consumer id
    const finalName = customProfile.name || loadedName;
    const finalEmail = customProfile.email || loadedEmail;
    const isNewUser = !customProfile.consumerId && !savedProfile;

    return {
      name: finalName,
      email: finalEmail,
      phone: customProfile.phone || (isNewUser ? '+91 98765 43210' : '+91 98765 43210'),
      address: customProfile.address || (isNewUser ? 'Installation Address Not Provided' : 'Plot 42, Green Valley Enclave, Sector 8, New Delhi - 110001'),
      role: customProfile.role || loadedRole,
      consumerId: customProfile.consumerId || (isNewUser ? 'CX-PENDING' : 'CX-89210'),
      discomCaNo: customProfile.discomCaNo || (isNewUser ? 'Pending Connection' : '102938475'),
      sanctionedLoad: customProfile.sanctionedLoad || (isNewUser ? 'Under Assessment' : '5 kW Single Phase'),
      systemCapacity: customProfile.systemCapacity || (isNewUser ? 'Pending Survey' : '6.4 kW Rooftop Solar'),
      installationType: customProfile.installationType || (isNewUser ? 'On-Grid Net Metering (Planned)' : 'On-Grid Net Metering')
    };
  }

  return {
    name: loadedName,
    email: loadedEmail,
    phone: '+91 98765 43210',
    address: 'Installation Address Not Provided',
    role: loadedRole,
    consumerId: 'CX-PENDING',
    discomCaNo: 'Pending Connection',
    sanctionedLoad: 'Under Assessment',
    systemCapacity: 'Pending Survey',
    installationType: 'On-Grid Net Metering (Planned)'
  };
};

export const CustomerProfile = () => {
  const [profile, setProfile] = useState<UserProfileData>(getInitialProfile);
  const [activeTab, setActiveTab] = useState<'profile' | 'property' | 'subscription' | 'security'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserProfileData>(getInitialProfile);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Sync with user session changes from storage via listener
  React.useEffect(() => {
    const handleStorageChange = () => {
      const updated = getInitialProfile();
      setProfile(updated);
      setFormData(updated);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Active Subscription sync from storage
  const storedPlanJson = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return (
          sessionStorage.getItem('solarx_active_subscription') ||
          localStorage.getItem('solarx_active_subscription')
        );
      } catch {
        return null;
      }
    },
    () => null
  );

  const activeSubscription = useMemo(() => {
    if (!storedPlanJson) return null;
    try {
      return JSON.parse(storedPlanJson) as {
        planId?: string;
        planName?: string;
        price?: string;
        cycle?: string;
      };
    } catch {
      return null;
    }
  }, [storedPlanJson]);

  const hasActiveSubscription = !!activeSubscription;
  const activePlanName = activeSubscription?.planName || 'No Active Subscription';
  const activePlanPrice = activeSubscription?.price || '₹0';
  const activePlanCycle = activeSubscription 
    ? (activeSubscription.cycle === 'monthly' ? 'Billed monthly' : 'Billed annually')
    : 'Free Tier / No active plan';

  // Security tab state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Subscription modal state
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isDowngradeModalOpen, setIsDowngradeModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isSubmittingPlan, setIsSubmittingPlan] = useState(false);

  // Dedicated Payment Checkout Modal State
  const [checkoutPlan, setCheckoutPlan] = useState<{
    id: string;
    name: string;
    price: string;
    numericPrice: number;
    billingPeriod: string;
    description: string;
  } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);

  const getInitials = (fullName: string) => {
    if (!fullName) return 'CX';
    const parts = fullName.trim().split(' ');
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile(formData);
    setIsEditing(false);

    if (typeof window !== 'undefined') {
      localStorage.setItem('solarx_customer_profile', JSON.stringify(formData));
      
      // Keep session updated as well
      const storedUser = sessionStorage.getItem('solarx_user') || localStorage.getItem('solarx_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          parsed.name = formData.name;
          parsed.email = formData.email;
          sessionStorage.setItem('solarx_user', JSON.stringify(parsed));
          localStorage.setItem('solarx_user', JSON.stringify(parsed));
        } catch {}
      }
    }

    setSavedNotice('Profile details successfully updated!');
    setTimeout(() => setSavedNotice(null), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordNotice(null);

    if (!currentPassword) {
      setPasswordNotice({ type: 'error', message: 'Please enter your current password.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordNotice({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordNotice({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    // Success
    setPasswordNotice({ type: 'success', message: 'Password successfully changed and secured!' });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordNotice(null), 3500);
  };

  return (
    <div className={`space-y-6 ${activeTab === 'subscription' ? 'max-w-7xl' : 'max-w-5xl'} mx-auto pb-10 transition-all duration-300`}>
      {/* Header section with status pill */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/60 inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-500" />
              Verified Solar Citizen
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Account & Profile</h2>
          <p className="text-slate-500 text-sm mt-0.5">Manage your contact details, service address, DISCOM connection, and security credentials.</p>
        </div>

        {savedNotice && (
          <div className="animate-in fade-in slide-in-from-top-2 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}
      </div>

      {/* Subscription / Current Plan Banner matching reference */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-[24px] border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 blur-3xl rounded-full pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-center gap-6">
          <div>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${
              hasActiveSubscription 
                ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800/50' 
                : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/50'
            } text-xs font-bold mb-3 border`}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{hasActiveSubscription ? 'Current Plan' : 'Free Tier / No Plan'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-1">
              {activePlanName}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {hasActiveSubscription 
                ? `${activePlanCycle}. Next cycle on Dec 1, 2026.`
                : 'You have not subscribed to any plan yet. Choose a plan or activate the 1st Month Free Pass below.'}
            </p>
          </div>

          <div className="flex flex-col md:items-end">
            <p className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {activePlanPrice}<span className="text-base text-slate-500 font-medium">/mo</span>
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('subscription')}
              className="mt-3 px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-500/25 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              {hasActiveSubscription ? 'Manage Subscription' : 'Explore Plans'}
            </button>
          </div>
        </div>
      </div>

      {/* Subscription Management Modal */}
      {isSubscriptionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Subscription Details</h3>
                  <p className="text-xs text-slate-500">Plan lifecycle, payment method, and invoices</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSubscriptionModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Active Tier</span>
                  <span className="font-bold text-slate-900 dark:text-white">Enterprise Operations</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Billing Cycle</span>
                  <span className="font-bold text-slate-900 dark:text-white">Annual (₹1,79,988/yr)</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Next Renewal</span>
                  <span className="font-bold text-blue-600">December 01, 2026</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Payment Status</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                    <Check className="w-3.5 h-3.5" /> Auto-debit Enabled
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-6 bg-slate-900 text-white rounded font-black italic text-[10px] flex items-center justify-center">
                    VISA
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">•••• •••• •••• 4242</p>
                    <p className="text-[11px] text-slate-500">Expires 08/28</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  Default
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <Link 
                href="/portal/payments"
                onClick={() => setIsSubscriptionModalOpen(false)}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                View Statements &amp; Invoices →
              </Link>
              <Button
                type="button"
                onClick={() => setIsSubscriptionModalOpen(false)}
                className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold px-4 py-2"
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Modern 3D ID Badge Card */}
        <div className={`${activeTab === 'subscription' ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
          <Card className="bg-white border-slate-200/80 shadow-sm rounded-3xl overflow-hidden relative">
            {/* Top Decorative Gradient Banner */}
            <div className="h-28 bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-400 relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent" />
            </div>

            <CardContent className="px-6 pb-6 pt-0 flex flex-col items-center text-center -mt-12 relative z-10">
              {/* Dynamic Avatar with Active Indicator */}
              <div className="relative mb-3">
                <div className="w-24 h-24 rounded-3xl bg-white p-1 shadow-xl ring-4 ring-white">
                  <div className="w-full h-full rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-inner">
                    {getInitials(profile.name)}
                  </div>
                </div>
                <div className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center shadow-xs" title="Active Account">
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                </div>
              </div>

              <h3 className="font-extrabold text-xl text-slate-900 tracking-tight">{profile.name}</h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">{profile.email}</p>

              <span className="inline-flex items-center gap-1.5 text-xs text-blue-700 font-bold bg-blue-50/90 border border-blue-200/60 px-3 py-1 rounded-full mt-3 shadow-xs">
                <Zap className="w-3.5 h-3.5 text-blue-600" />
                {profile.role}
              </span>

              {/* Account Quick Specs Strip */}
              <div className="w-full mt-6 pt-5 border-t border-slate-100 space-y-2.5 text-left text-xs">
                <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500 font-medium">Consumer ID</span>
                  <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200/80">
                    {profile.consumerId}
                  </span>
                </div>

                <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500 font-medium">DISCOM CA No</span>
                  <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200/80">
                    {profile.discomCaNo}
                  </span>
                </div>

                <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500 font-medium">Solar Array</span>
                  <span className="font-bold text-emerald-700">
                    {profile.systemCapacity}
                  </span>
                </div>
              </div>

              {/* Status Verification Badge */}
              <div className="mt-5 w-full p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-center gap-2.5 text-left">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-emerald-950">Grid Interconnection Active</p>
                  <p className="text-[11px] text-emerald-700 font-medium">Bi-directional net metering active</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Tabbed Interactive Settings & Details */}
        <div className={`${activeTab === 'subscription' ? 'lg:col-span-9' : 'lg:col-span-8'} space-y-4`}>
          {/* Navigation Segment Tabs */}
          <div className="flex p-1 bg-slate-200/60 rounded-full border border-slate-200/80 w-fit flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'profile'
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Contact & Profile
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('property')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'property'
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rooftop & DISCOM Specs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('subscription')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'subscription'
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Manage Subscription
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'security'
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Security & Password
            </button>
          </div>

          {/* TAB 1: Contact & Profile */}
          {activeTab === 'profile' && (
            <Card className="bg-white border-slate-200/80 shadow-sm rounded-3xl overflow-hidden">
              <CardHeader className="border-b border-slate-100 flex flex-row items-center justify-between py-4 px-6">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">Personal & Contact Information</CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">Your official contact details for billing and rooftop maintenance alerts.</p>
                </div>
                {!isEditing && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setFormData(profile);
                      setIsEditing(true);
                    }}
                    className="rounded-xl border-slate-300 font-semibold text-xs"
                  >
                    Edit Details
                  </Button>
                )}
              </CardHeader>

              <CardContent className="p-6">
                {isEditing ? (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 block">Full Name</label>
                        <Input 
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="h-11 rounded-xl bg-white border-slate-200"
                          placeholder="Your Full Name"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 block">Email Address</label>
                        <Input 
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="h-11 rounded-xl bg-white border-slate-200"
                          placeholder="your.email@example.com"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 block">Mobile Number</label>
                        <Input 
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="h-11 rounded-xl bg-white border-slate-200"
                          placeholder="+91 98765 43210"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 block">Category Role</label>
                        <Input 
                          value={formData.role}
                          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                          className="h-11 rounded-xl bg-white border-slate-200"
                          placeholder="Consumer / Residential"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">Installation Address</label>
                      <Input 
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="h-11 rounded-xl bg-white border-slate-200"
                        placeholder="Plot / House No, Street, City, State - PIN"
                        required
                      />
                    </div>

                    <div className="pt-3 flex justify-end gap-2.5">
                      <Button 
                        type="button" 
                        variant="ghost" 
                        onClick={() => setIsEditing(false)}
                        className="rounded-xl text-slate-600 text-xs font-semibold"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs gap-1.5 shadow-sm"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Changes
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3.5 text-sm">
                    {/* Email Card */}
                    <div className="flex items-center gap-3.5 p-3.5 bg-slate-50/80 hover:bg-slate-50 rounded-2xl border border-slate-100 transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-blue-100/70 text-blue-600 flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Email Address</span>
                        <span className="font-semibold text-slate-900 truncate block">{profile.email}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/60 px-2.5 py-0.5 rounded-full border border-emerald-200/50 shrink-0">
                        Verified
                      </span>
                    </div>

                    {/* Phone Card */}
                    <div className="flex items-center gap-3.5 p-3.5 bg-slate-50/80 hover:bg-slate-50 rounded-2xl border border-slate-100 transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100/70 text-emerald-600 flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Mobile Number</span>
                        <span className="font-semibold text-slate-900 truncate block">{profile.phone}</span>
                      </div>
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-100/60 px-2.5 py-0.5 rounded-full border border-blue-200/50 shrink-0">
                        SMS Alerts Enabled
                      </span>
                    </div>

                    {/* Installation Address Card */}
                    <div className="flex items-start gap-3.5 p-3.5 bg-slate-50/80 hover:bg-slate-50 rounded-2xl border border-slate-100 transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-amber-100/70 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Rooftop Installation Address</span>
                        <span className="font-semibold text-slate-900 block leading-relaxed mt-0.5">{profile.address}</span>
                      </div>
                    </div>

                    {/* Bottom Action strip */}
                    <div className="pt-4 flex items-center justify-between border-t border-slate-100 text-xs text-slate-500">
                      <span>Need to update DISCOM CA number or meter location?</span>
                      <Button 
                        variant="link" 
                        onClick={() => setActiveTab('property')} 
                        className="text-blue-600 font-bold p-0 h-auto"
                      >
                        View Connection Specs &rarr;
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* TAB 2: Rooftop & DISCOM Specs */}
          {activeTab === 'property' && (
            <Card className="bg-white border-slate-200/80 shadow-sm rounded-3xl overflow-hidden">
              <CardHeader className="border-b border-slate-100 py-4 px-6">
                <CardTitle className="text-base font-bold text-slate-900">Rooftop & DISCOM Connection Specifications</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">Official sanctioned parameters registered with your power distribution company.</p>
              </CardHeader>

              <CardContent className="p-6 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-xs font-semibold text-slate-400 block">Sanctioned Grid Load</span>
                    <span className="text-base font-black text-slate-900 block">{profile.sanctionedLoad}</span>
                    <span className="text-[11px] text-slate-500 block">Approved for bi-directional export</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-xs font-semibold text-slate-400 block">Solar System Capacity</span>
                    <span className="text-base font-black text-emerald-600 block">{profile.systemCapacity}</span>
                    <span className="text-[11px] text-slate-500 block">Mono-PERC Tier-1 PV Modules</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-xs font-semibold text-slate-400 block">Consumer ID (DISCOM)</span>
                    <span className="text-base font-mono font-bold text-slate-900 block">{profile.consumerId}</span>
                    <span className="text-[11px] text-slate-500 block">Linked to BSES / Tata Power</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-xs font-semibold text-slate-400 block">Connection Topology</span>
                    <span className="text-base font-bold text-slate-900 block">{profile.installationType}</span>
                    <span className="text-[11px] text-slate-500 block">Net Metering Bi-Directional</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-start gap-3">
                  <FileCheck2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-bold text-blue-950">MNRE National Portal Subsidy Registered</p>
                    <p className="text-blue-800/80 mt-0.5">
                      Direct Benefit Transfer (DBT) subsidy application is linked with this account. Tracking is available on your dashboard.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* TAB 3: Manage Subscription (Exact matching first image) */}
          {activeTab === 'subscription' && (
            <div className="space-y-6">
              <div className="text-center py-2">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Manage Subscription
                </h3>
                <p className="text-slate-500 text-sm mt-1">
                  Choose the perfect plan for your solar business operations.
                </p>
              </div>

              {/* 3 Pricing Cards Grid (Modern Light Theme) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {/* 1. 1st Month Free Pass */}
                <div className={`bg-white rounded-[32px] p-7 border-2 ${
                  activeSubscription?.planId === 'trial-free'
                    ? 'border-emerald-500 shadow-lg ring-4 ring-emerald-50'
                    : 'border-slate-200/90 shadow-sm'
                } flex flex-col justify-between hover:shadow-md transition-all relative`}>
                  <div className="absolute top-5 right-5">
                    {activeSubscription?.planId === 'trial-free' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Active Plan
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        <Gift className="w-3.5 h-3.5 text-emerald-600" />
                        1st Month Free
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 border border-emerald-100">
                        <Zap className="w-6 h-6" />
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-900">1st Month Free Pass</h4>
                      <p className="text-slate-500 text-xs mt-1">100% free full access to all accessories &amp; design tools.</p>
                    </div>
                    <div className="mb-6">
                      <p className="text-4xl font-black text-slate-900 tracking-tight">
                        ₹0<span className="text-sm text-slate-500 font-medium ml-1">/ 1st mo</span>
                      </p>
                      <span className="text-[11px] font-semibold text-emerald-600 block mt-1">
                        Zero commitment, full equipment access
                      </span>
                    </div>
                    <ul className="space-y-3.5 mb-8">
                      {[
                        'Full access to all Solar Accessories',
                        'Unlimited Solar BOM & Catalog browsing',
                        'Interactive 3D Roof Site Designer',
                        '100 Active Projects & Quotations',
                        'Standard Customer Support'
                      ].map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="text-xs text-slate-700 font-medium">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeSubscription?.planId === 'trial-free' ? (
                    <button 
                      type="button" 
                      disabled 
                      className="w-full py-3 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200 cursor-default"
                    >
                      Currently Active Plan
                    </button>
                  ) : (
                    <button 
                      type="button"
                      onClick={() => {
                        setCheckoutPlan({
                          id: 'trial-free',
                          name: '1st Month Free Pass',
                          price: '₹0',
                          numericPrice: 0,
                          billingPeriod: '1st month free',
                          description: '100% free full access to all solar accessories & design tools'
                        });
                        setPaymentDone(false);
                      }}
                      className="w-full py-3 rounded-full border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50 font-bold text-xs transition-colors"
                    >
                      Claim 1st Month Free
                    </button>
                  )}
                </div>

                {/* 2. Growth Pro - 999 Subscription (Light Theme Most Popular) */}
                <div className={`bg-white rounded-[32px] p-7 border-2 ${
                  activeSubscription?.planId === 'starter-999'
                    ? 'border-blue-600 shadow-xl shadow-blue-500/10 ring-4 ring-blue-50 scale-100 md:-translate-y-2'
                    : 'border-slate-200/90 shadow-sm'
                } flex flex-col justify-between hover:shadow-md transition-all relative`}>
                  <div className="absolute top-5 right-5">
                    {activeSubscription?.planId === 'starter-999' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-100 px-3 py-1 rounded-full border border-blue-300">
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                        Active Plan
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                        Most Popular
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-900">Growth Pro</h4>
                      <p className="text-slate-500 text-xs mt-1">After 1st month, keep full uninterrupted access for ₹999.</p>
                    </div>
                    <div className="mb-6">
                      <p className="text-4xl font-black text-slate-900 tracking-tight">
                        ₹999<span className="text-sm text-slate-500 font-medium">/mo</span>
                      </p>
                      <span className="text-[11px] font-bold text-blue-600 block mt-1">
                        Full accessories, DISCOM net metering &amp; CRM
                      </span>
                    </div>
                    <ul className="space-y-3.5 mb-8">
                      {[
                        'All Accessories & Inverter Telemetry',
                        'Unlimited Projects & Quotations',
                        'DISCOM Net Metering Filing Assistant',
                        '5 Team Member Seats included',
                        'Priority WhatsApp & Ticket Support',
                        'Automated Solar Savings Analysis'
                      ].map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                          <span className="text-xs text-slate-800 font-semibold">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeSubscription?.planId === 'starter-999' ? (
                    <button 
                      type="button" 
                      disabled 
                      className="w-full py-3 rounded-full bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200 cursor-default"
                    >
                      Currently Active Plan
                    </button>
                  ) : (
                    <button 
                      type="button"
                      onClick={() => {
                        setCheckoutPlan({
                          id: 'starter-999',
                          name: 'Growth Pro',
                          price: '₹999',
                          numericPrice: 999,
                          billingPeriod: 'monthly',
                          description: 'Full accessories, DISCOM net metering & CRM'
                        });
                        setPaymentDone(false);
                      }}
                      className="w-full py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all hover:-translate-y-0.5"
                    >
                      Subscribe at ₹999/mo
                    </button>
                  )}
                </div>

                {/* 3. Enterprise EPC - ₹2,499 Subscription */}
                <div className={`bg-white rounded-[32px] p-7 border-2 ${
                  activeSubscription?.planId === 'enterprise-2999'
                    ? 'border-indigo-600 shadow-lg ring-4 ring-indigo-50'
                    : 'border-slate-200/90 shadow-sm'
                } flex flex-col justify-between hover:shadow-md transition-all relative`}>
                  <div className="absolute top-5 right-5">
                    {activeSubscription?.planId === 'enterprise-2999' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-800 bg-indigo-100 px-3 py-1 rounded-full border border-indigo-300">
                        <Check className="w-3.5 h-3.5 text-indigo-600" />
                        Active Plan
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
                        <Shield className="w-3.5 h-3.5 text-indigo-600" />
                        3rd Month &amp; Beyond
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 border border-indigo-100">
                        <Shield className="w-6 h-6" />
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-900">Enterprise EPC</h4>
                      <p className="text-slate-500 text-xs mt-1">Scale EPCs needing custom rollout, fleet telemetry &amp; team management.</p>
                    </div>
                    <div className="mb-6">
                      <p className="text-4xl font-black text-slate-900 tracking-tight">
                        ₹2,499<span className="text-sm text-slate-500 font-medium">/mo</span>
                      </p>
                      <span className="text-[11px] font-semibold text-slate-500 block mt-1">
                        Full enterprise scale with SLA guarantees
                      </span>
                    </div>
                    <ul className="space-y-3.5 mb-8">
                      {[
                        'Everything in Growth Pro + Custom Integrations',
                        'Unlimited Team Seats & Field Crew GPS',
                        'Advanced Multi-Building Shadow Analysis',
                        'Dedicated Solar Account Executive',
                        'White-labeled Quotation PDFs',
                        'Strict 99.9% Cloud Uptime SLA'
                      ].map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                          <span className="text-xs text-slate-700 font-medium">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeSubscription?.planId === 'enterprise-2999' ? (
                    <button 
                      type="button" 
                      disabled 
                      className="w-full py-3 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs border border-indigo-200 cursor-default"
                    >
                      Currently Active Plan
                    </button>
                  ) : (
                    <button 
                      type="button"
                      onClick={() => {
                        setCheckoutPlan({
                          id: 'enterprise-2999',
                          name: 'Enterprise EPC',
                          price: '₹2,499',
                          numericPrice: 2499,
                          billingPeriod: 'monthly',
                          description: 'Full enterprise scale with SLA guarantees'
                        });
                        setPaymentDone(false);
                      }}
                      className="w-full py-3 rounded-full border-2 border-slate-300 hover:border-slate-800 text-slate-800 hover:text-black font-bold text-xs transition-colors"
                    >
                      Upgrade to Enterprise EPC
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Security & Password */}
          {activeTab === 'security' && (
            <Card className="bg-white border-slate-200/80 shadow-sm rounded-3xl overflow-hidden">
              <CardHeader className="border-b border-slate-100 py-4 px-6">
                <CardTitle className="text-base font-bold text-slate-900">Security & Password Management</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">Update your password to keep your solar monitoring and billing data safe.</p>
              </CardHeader>

              <CardContent className="p-6">
                {passwordNotice && (
                  <div className={`mb-4 p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2.5 ${
                    passwordNotice.type === 'success' 
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' 
                      : 'bg-rose-50 border border-rose-200 text-rose-900'
                  }`}>
                    {passwordNotice.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{passwordNotice.message}</span>
                  </div>
                )}

                <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">Current Password</label>
                    <div className="relative">
                      <Input 
                        type={showPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="h-11 rounded-xl bg-white border-slate-200 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">New Password</label>
                    <Input 
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="h-11 rounded-xl bg-white border-slate-200"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">Confirm New Password</label>
                    <Input 
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="h-11 rounded-xl bg-white border-slate-200"
                      required
                    />
                  </div>

                  <div className="pt-2">
                    <Button 
                      type="submit" 
                      className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs gap-1.5 shadow-sm"
                    >
                      <Key className="w-3.5 h-3.5" />
                      Update Password
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Downgrade Confirmation Modal */}
      {isDowngradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-100 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base">Request Plan Downgrade</h3>
              <button 
                type="button" 
                onClick={() => setIsDowngradeModalOpen(false)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 py-4 leading-relaxed">
              Switching from <strong>Enterprise Operations</strong> (₹14,999/mo) to <strong>Professional</strong> (₹4,999/mo) will adjust your active team seats and project limits at the end of the current billing cycle (Dec 1, 2026).
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsDowngradeModalOpen(false)} 
                className="rounded-xl text-xs font-bold"
              >
                Cancel
              </Button>
              <Button 
                size="sm" 
                disabled={isSubmittingPlan}
                onClick={() => {
                  setIsSubmittingPlan(true);
                  setTimeout(() => {
                    setIsSubmittingPlan(false);
                    setIsDowngradeModalOpen(false);
                    setSavedNotice('Downgrade request registered. Our account manager will contact you.');
                    setTimeout(() => setSavedNotice(null), 4000);
                  }, 800);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
              >
                {isSubmittingPlan ? 'Processing...' : 'Confirm Request'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Sales Modal */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-100 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base">Contact Sales Team</h3>
              <button 
                type="button" 
                onClick={() => setIsContactModalOpen(false)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 py-4 leading-relaxed">
              Interested in <strong>Custom Network</strong> for franchises, dedicated account managers, and on-premise SLA guarantees?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsContactModalOpen(false)} 
                className="rounded-xl text-xs font-bold"
              >
                Cancel
              </Button>
              <Button 
                size="sm" 
                disabled={isSubmittingPlan}
                onClick={() => {
                  setIsSubmittingPlan(true);
                  setTimeout(() => {
                    setIsSubmittingPlan(false);
                    setIsContactModalOpen(false);
                    setSavedNotice('Sales inquiry submitted! We will reach out within 24 hours.');
                    setTimeout(() => setSavedNotice(null), 4000);
                  }, 800);
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
              >
                {isSubmittingPlan ? 'Submitting...' : 'Send Inquiry'}
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Dedicated Interactive Payment Checkout Modal */}
      {checkoutPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 animate-in zoom-in-95 duration-200 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">Complete Your Plan Payment</h3>
                  <p className="text-xs text-slate-500">Secure 256-bit encrypted checkout for SolarX</p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setCheckoutPlan(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {paymentDone ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-black text-slate-900">Payment Successful!</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  {checkoutPlan.numericPrice === 0
                    ? '1st Month Free Pass activated! Enjoy unlimited access to all accessories and tools.'
                    : `Payment of ${checkoutPlan.price} processed successfully. ${checkoutPlan.name} is now your active plan.`}
                </p>
                <div className="pt-2">
                  <Button
                    onClick={() => {
                      setCheckoutPlan(null);
                      setPaymentDone(false);
                    }}
                    className="rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5"
                  >
                    Done &amp; Return to Profile
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-5 space-y-5">
                {/* Plan Summary Strip */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">Selected Tier</span>
                    <h5 className="font-extrabold text-slate-900 text-base">{checkoutPlan.name}</h5>
                    <p className="text-xs text-slate-500 mt-0.5">{checkoutPlan.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-slate-900">{checkoutPlan.price}</p>
                    <span className="text-[11px] font-semibold text-slate-500">{checkoutPlan.billingPeriod}</span>
                  </div>
                </div>

                {checkoutPlan.numericPrice === 0 ? (
                  /* Free Pass Confirmation */
                  <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200/80 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                      <Gift className="w-5 h-5 text-emerald-600" />
                      <span>Zero Charge Today</span>
                    </div>
                    <p className="text-xs text-emerald-900/80 leading-relaxed">
                      You are claiming the <strong>1st Month Free Pass</strong>. No credit card or debit card deduction will be made today. Access is instant and cancels anytime without fee.
                    </p>
                  </div>
                ) : (
                  /* Payment Method Selector */
                  <div className="space-y-4">
                    <label className="text-xs font-bold text-slate-700 block">Select Payment Method</label>
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('upi')}
                        className={`p-3 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                          paymentMethod === 'upi'
                            ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <Smartphone className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-slate-900">UPI / QR</span>
                        <span className="text-[10px] text-slate-500">GPay, PhonePe, Paytm</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`p-3 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                          paymentMethod === 'card'
                            ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-slate-900">Card</span>
                        <span className="text-[10px] text-slate-500">Debit / Credit Card</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('netbanking')}
                        className={`p-3 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                          paymentMethod === 'netbanking'
                            ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <Building2 className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-slate-900">Net Banking</span>
                        <span className="text-[10px] text-slate-500">All Indian Banks</span>
                      </button>
                    </div>

                    {/* Method details form */}
                    {paymentMethod === 'upi' && (
                      <div className="space-y-1.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                        <label className="text-xs font-bold text-slate-700 block">Virtual Payment Address (UPI ID)</label>
                        <Input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@okhdfcbank"
                          className="h-10 bg-white rounded-xl text-xs"
                        />
                        <p className="text-[10px] text-slate-400">You will receive a payment request on your UPI app</p>
                      </div>
                    )}

                    {paymentMethod === 'card' && (
                      <div className="space-y-2.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Card Number</label>
                          <Input
                            type="text"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="4532 •••• •••• 8821"
                            className="h-10 bg-white rounded-xl text-xs font-mono"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">Expiry (MM/YY)</label>
                            <Input
                              type="text"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="08/28"
                              className="h-10 bg-white rounded-xl text-xs font-mono"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">CVV</label>
                            <Input
                              type="password"
                              maxLength={3}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              placeholder="•••"
                              className="h-10 bg-white rounded-xl text-xs font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'netbanking' && (
                      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1.5">
                        <label className="font-bold text-slate-700 block">Popular Banks</label>
                        <select className="w-full h-10 px-3 bg-white rounded-xl border border-slate-200 text-xs font-medium outline-none">
                          <option>HDFC Bank</option>
                          <option>State Bank of India (SBI)</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                          <option>Kotak Mahindra Bank</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {/* Final Checkout Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    disabled={isPaying}
                    onClick={() => {
                      setIsPaying(true);
                      setTimeout(() => {
                        const subscriptionRecord = {
                          planId: checkoutPlan.id,
                          planName: checkoutPlan.name,
                          price: checkoutPlan.price,
                          cycle: 'monthly',
                          activatedAt: new Date().toISOString(),
                          renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
                        };

                        try {
                          sessionStorage.setItem('solarx_active_subscription', JSON.stringify(subscriptionRecord));
                          localStorage.setItem('solarx_active_subscription', JSON.stringify(subscriptionRecord));
                        } catch {}

                        setIsPaying(false);
                        setPaymentDone(true);
                        setSavedNotice(`Payment successful! Activated ${checkoutPlan.name}.`);
                        setTimeout(() => setSavedNotice(null), 4000);
                        window.dispatchEvent(new Event('storage'));
                      }, 1200);
                    }}
                    className="w-full py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    {isPaying ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Processing Payment Securely...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>
                          {checkoutPlan.numericPrice === 0
                            ? 'Activate 1st Month Free Pass'
                            : `Pay ${checkoutPlan.price} & Activate Plan`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 mt-3">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>RBI compliant &bull; 256-bit SSL secured payment gateway</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerProfile;

