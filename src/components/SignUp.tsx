//#00E5FF (light blue)

//#0B1326 (black)

//#060E20 (darker black)


function SignUp({ onSwitch }: { onSwitch: () => void }) {
  return (
    <div className="flex justify-center items-center min-h-screen bg-[#030712] text-white">
      <div className="border border-[#262626] p-8 rounded flex flex-col gap-5 w-130 h-130 bg-[#0F172A]">
      <h1 className="text-3xl font-bold">Create your account</h1>

      <p>Identify circuit errors and get clear fixes in seconds.</p>

      <form className="flex flex-col gap-5">
        <div className="flex flex-col">
          <label className="font-bold">Name</label>
          <input className="border border-[#262626] bg-[#060E20] p-2 focus:outline-none focus:ring-2 focus:ring-[#00E5FF] rounded border" type="text" placeholder="Enter your name" />
        </div>

        <div className="flex flex-col">
          <label className="font-bold">Email</label>
          <input className="border border-[#262626] bg-[#060E20] p-2 focus:outline-none focus:ring-2 focus:ring-[#00E5FF] rounded border" type="email" placeholder="Enter your email" />
        </div>

        <div className="flex flex-col">
          <label className="font-bold">Password</label>
          <input className="border border-[#262626] bg-[#060E20] p-2 focus:outline-none focus:ring-2 focus:ring-[#00E5FF] rounded border" type="password" placeholder="Enter your password" />
        </div>

        <button type="button" className="border border-[#00B8D4] cursor-pointer hover:scale-102 hover:bg-[#66F0FF] p-2 font-bold bg-[#00E5FF] rounded text-[#060E20]">Create Account</button>
      </form>

      <p className="text-center">
        Already have an account?{" "}
        <button onClick={onSwitch} className="cursor-pointer hover:text-[#66F0FF] hover:underline p-2 font-bold text-[#00E5FF]" type="button">Sign In</button>
      </p>
    </div>
    </div>
  );
}

export default SignUp;