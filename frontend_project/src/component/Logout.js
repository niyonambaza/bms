import axios from "axios";

function Logout() {
  const logout = () => {
    axios.post("http://localhost:5000/logout", {}, { withCredentials: true })
      .then(() => {
        window.location.href = "/login";
      });
  };

  return <button onClick={logout}>Logout</button>;
}

export default Logout;