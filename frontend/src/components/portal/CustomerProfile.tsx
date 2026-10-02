'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Mail, Phone, MapPin, Shield, Key } from 'lucide-react';

export const CustomerProfile = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Account & Profile</h2>
        <p className="text-slate-600 mt-1">Manage your contact details, service address, and security settings.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-white border-slate-200 shadow-sm md:col-span-1 flex flex-col items-center text-center p-6">
          <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-2xl mb-4">
            JD
          </div>
          <h3 className="font-bold text-lg text-slate-900">John Doe</h3>
          <span className="text-xs text-blue-600 font-semibold bg-blue-50 px-2.5 py-1 rounded-full mt-1">
            Consumer / Residential
          </span>
          <p className="text-xs text-slate-500 mt-4">Consumer ID: <strong>CX-89210</strong></p>
          <p className="text-xs text-slate-500">DISCOM CA No: <strong>102938475</strong></p>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base text-slate-900">Contact & Rooftop Property</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <span className="text-xs text-slate-400 block">Email Address</span>
                <span className="font-medium text-slate-800">john.doe@example.com</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <span className="text-xs text-slate-400 block">Mobile Number</span>
                <span className="font-medium text-slate-800">+91 98765 43210</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <span className="text-xs text-slate-400 block">Installation Address</span>
                <span className="font-medium text-slate-800">Plot 42, Green Valley Enclave, Sector 8, New Delhi - 110001</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <Button variant="outline" className="border-slate-300">Change Password</Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">Update Profile</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CustomerProfile;
