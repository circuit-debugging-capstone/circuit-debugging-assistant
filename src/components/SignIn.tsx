//#00E5FF (light blue)

//#0B1326 (black)

//#060E20 (darker black)

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import signInBreadboard from "../assets/sign-in-breadboard.png";

function getCsrfToken() {
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrftoken="));

  return cookie ? cookie.split("=")[1] : "";
}

function SignIn({
  onLogin,
}: {
  onLogin: (user: { username: string }) => void;
}) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    await fetch("http://localhost:8000/api/auth/session/", {
      credentials: "include",
    });

    const csrfToken = getCsrfToken();

    const response = await fetch("http://localhost:8000/api/auth/sign-in/", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "X-CSRFToken": csrfToken,
      },
      body: new URLSearchParams({
        username: username,
        password: password,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      onLogin(data.user);
      navigate("/home");
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[56%_44%]">
      <div className="relative isolate grid min-h-52 place-items-center overflow-hidden bg-[#E6E6E6] px-6 py-10 text-center text-[#141414] lg:min-h-0">
        <img
          src={signInBreadboard}
          alt=""
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-white/[0.72]"
        />
        <div className="space-y-3">
          <p className="font-serif text-4xl tracking-tight xl:text-6xl">
            CircuitDebugger
          </p>
          <p className="text-sm sm:text-base">
            Compare your schematic with the circuit on your bench.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-[#030712] px-4 py-8 text-white">
        <div className="border border-[#262626] p-8 rounded flex flex-col gap-5 w-120 h-120 bg-[#111D35]">
          <h1 className="text-3xl font-bold">Sign In to Circuit Buddy</h1>

          <p>
            Sign in to catch circuit errors and get step-by-step fix guidance.
          </p>

          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <div className="flex flex-col">
              <label className="font-bold">Username</label>
              <input
                className="border border-[#262626] bg-[#030712] p-2 focus:outline-none focus:ring-2 focus:ring-[#00E5FF] rounded border"
                type="text"
                placeholder="Enter your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="flex flex-col">
              <label className="font-bold">Password</label>
              <input
                className="border border-[#262626] bg-[#030712] p-2 focus:outline-none focus:ring-2 focus:ring-[#00E5FF] rounded border"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="border border-[#00B8D4] cursor-pointer hover:scale-102 hover:bg-[#66F0FF] p-2 font-bold bg-[#00E5FF] rounded text-[#060E20]"
            >
              Sign In
            </button>
          </form>

          <p className="text-center">
            New to Circuit Buddy?{" "}
            <button
              onClick={() => navigate("/signup")}
              className="cursor-pointer hover:text-[#66F0FF] hover:underline font-bold text-[#00E5FF]"
              type="button"
            >
              Create an account
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}

export default SignIn;
