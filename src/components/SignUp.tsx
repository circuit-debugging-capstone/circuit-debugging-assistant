//#00E5FF (light blue)

//#0B1326 (black)

//#060E20 (darker black)

import { useState } from "react";
import { useNavigate } from "react-router-dom";

function getCsrfToken() {
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrftoken="));

  return cookie ? cookie.split("=")[1] : "";
}

function SignUp({
  onLogin,
}: {
  onLogin: (user: { username: string }) => void;
}) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    await fetch("http://localhost:8000/api/auth/session/", {
      credentials: "include",
    });

    const csrfToken = getCsrfToken();
    console.log(csrfToken);

    const response = await fetch("http://localhost:8000/api/auth/sign-up/", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "X-CSRFToken": csrfToken,
      },
      body: new URLSearchParams({
        username: username,
        password1: password,
        password2: confirmPassword,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      onLogin(data.user);
      navigate("/home");
    }
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#030712] text-white">
      <div className="border border-[#262626] p-8 rounded flex flex-col gap-5 w-130 h-130 bg-[#111D35]">
        <h1 className="text-3xl font-bold">Create your account</h1>

        <p>Identify circuit errors and get clear fixes in seconds.</p>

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

          <div className="flex flex-col">
            <label className="font-bold">Confirm Password</label>
            <input
              className="border border-[#262626] bg-[#030712] p-2 focus:outline-none focus:ring-2 focus:ring-[#00E5FF] rounded border"
              type="password"
              placeholder="Enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="border border-[#00B8D4] cursor-pointer hover:scale-102 hover:bg-[#66F0FF] p-2 font-bold bg-[#00E5FF] rounded text-[#060E20]"
          >
            Create Account
          </button>
        </form>

        <p className="text-center">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/signin")}
            className="cursor-pointer hover:text-[#66F0FF] hover:underline p-2 font-bold text-[#00E5FF]"
            type="button"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}

export default SignUp;
