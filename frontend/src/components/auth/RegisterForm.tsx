
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Controller, useForm } from 'react-hook-form';
import {
  registerSchema,
  type RegisterSchemaInputType,
  type RegisterSchemaType,
} from '../../schemas/registerSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router';
import { useRegisterUserApiMutation } from '@/features/auth/authApi';
import toast from 'react-hot-toast';
import ImageDropzone from '@/components/shared/ImageDropZone';
import IdentityVerificationSection from './IdentityVerificationSection';
import { useState } from 'react';
import { Error } from '@/components/shared/Error';
import { Eye, EyeOff } from 'lucide-react';

function RegisterForm() {
  const [visible, setVisible] = useState({
    password: false,
    confirmPassword: false,
  });

  const form = useForm<RegisterSchemaInputType, any, RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      avatar: undefined,
      role: 'client',
    },
  });

  const [registerUserApi] = useRegisterUserApiMutation();
  const role = form.watch('role');

  const handleRegister = async (data: RegisterSchemaType) => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (key === 'location') {
        formData.append('location', JSON.stringify(value));
      } else {
        formData.append(key, value as any);
      }
    });

    try {
      const res = await registerUserApi(formData).unwrap();
      toast.success(res.message);
      form.reset();
      form.setValue('role', role);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex justify-center items-center py-10 px-4">
      <Card className="w-full max-w-2xl shadow-lg">
        {/* Header */}
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Create Your Account
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={form.handleSubmit(handleRegister)} className="space-y-6">

            {/* ROLE SELECTION */}
            <div>
              <Label className="mb-2 block">Register As</Label>

              <div className="flex gap-3">
                {/* CLIENT */}
                <button
                  type="button"
                  onClick={() => {
                    form.reset();
                    form.setValue('role', 'client');
                  }}
                  className={`flex-1 border rounded-lg p-3 text-sm font-medium transition ${
                    form.watch('role') === 'client'
                      ? 'bg-purple-700 text-white border-purple-700'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  👤 Client
                  <p className="text-xs opacity-80">Hire Services</p>
                </button>

                {/* PROVIDER */}
                <button
                  type="button"
                  onClick={() => {
                    form.reset();
                    form.setValue('role', 'provider');
                  }}
                  className={`flex-1 border rounded-lg p-3 text-sm font-medium transition ${
                    form.watch('role') === 'provider'
                      ? 'bg-purple-700 text-white border-purple-700'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  🛠 Provider
                  <p className="text-xs opacity-80">Offer Services</p>
                </button>
              </div>
            </div>

            {/* AVATAR */}
            <div>
              <div className="flex gap-1">
                <Label>Profile Picture</Label>
                {role === 'provider' && <span className="text-red-500">*</span>}
                {role === 'client' && <span className="text-sm">(Optional)</span>}
              </div>

              <Controller
                name="avatar"
                control={form.control}
                render={({ field }) => (
                  <ImageDropzone
                    label="avatar"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />

              <Error msg={form.formState.errors.avatar?.message} />
            </div>

            {/* IDENTITY VERIFICATION */}
            {role === 'provider' && (
              <IdentityVerificationSection
                control={form.control}
                errors={form.formState.errors}
              />
            )}

            {/* BASIC INFO */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex gap-1">
                  <Label>Name</Label>
                  <span className="text-red-500">*</span>
                </div>
                <Input {...form.register('name')} />
                <Error msg={form.formState.errors.name?.message} />
              </div>

              <div>
                <div className="flex gap-1">
                  <Label>Email</Label>
                  <span className="text-red-500">*</span>
                </div>
                <Input {...form.register('email')} />
                <Error msg={form.formState.errors.email?.message} />
              </div>

              <div className="relative">
                <div className="flex gap-1">
                  <Label>Password</Label>
                  <span className="text-red-500">*</span>
                </div>
                <Input
                  type={visible.password ? 'text' : 'password'}
                  {...form.register('password')}
                />
                <button
                  type="button"
                  onClick={() =>
                    setVisible((prev) => ({
                      ...prev,
                      password: !prev.password,
                    }))
                  }
                  className="absolute right-3 top-9 -translate-y-1/2"
                >
                  {visible.password ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
                <Error msg={form.formState.errors.password?.message} />
              </div>

              <div className="relative">
                <div className="flex gap-1">
                  <Label>Confirm Password</Label>
                  <span className="text-red-500">*</span>
                </div>
                <Input
                  type={visible.confirmPassword ? 'text' : 'password'}
                  {...form.register('confirmPassword')}
                />
                <button
                  type="button"
                  onClick={() =>
                    setVisible((prev) => ({
                      ...prev,
                      confirmPassword: !prev.confirmPassword,
                    }))
                  }
                  className="absolute right-3 top-9 -translate-y-1/2"
                >
                  {visible.confirmPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
                <Error msg={form.formState.errors.confirmPassword?.message} />
              </div>
            </div>

            {/* SUBMIT */}
            <div className="space-y-3">
              <Button className="w-full bg-purple-700 hover:bg-purple-800">
                Create Account
              </Button>

              {/* SIGN IN LINK */}
              <p className="text-center text-sm text-gray-600">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-purple-700 hover:text-purple-800 hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default RegisterForm;
