export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className='flex min-h-svh flex-1 items-center justify-center p-5 sm:p-10'>
      <div className='w-full max-w-3xl'>{children}</div>
    </div>
  );
}
