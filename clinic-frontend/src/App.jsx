import { useState, useEffect } from "react";

export default function App() {
  // all states inside component
  const [token, setToken] = useState("");
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  useEffect(() => {
    if (token) {
      getDoctors();
    }
  }, [token]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [selectedPatient, setSelectedPatient] = useState("");
  const [date, setDate] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [disease, setDisease] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // login
  const login = async () => {
    const res = await fetch("https://clinic-api-yg3y.onrender.com/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: "maher_01",
        password: "404"
      })
    });

    const data = await res.json();
    setToken(data.access_token);
  };

  // get patients
  const getPatients = async () => {
    const res = await fetch("https://clinic-api-yg3y.onrender.com/patients", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();
    setPatients(data);
  };

  const getDoctors = async () => {
    const res = await fetch("https://clinic-api-yg3y.onrender.com/doctors");
    const data = await res.json();
    setDoctors(data);
  };

  const createAppointment = async () => {
    await fetch("https://clinic-api-yg3y.onrender.com/appointments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        patient_id: Number(selectedPatient),
        doctor_id: Number(selectedDoctor),
        date: date
      })
    });

    getAppointments(); // refresh
  };

  const getAppointments = async () => {
      const res = await fetch("https://clinic-api-yg3y.onrender.com/appointments", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();
      setAppointments(data);
    };

  const deleteAppointment = async (id) => {
    await fetch(`https://clinic-api-yg3y.onrender.com/appointments/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    getAppointments(); // refresh list
  };

  // add patient (now correctly placed)
  const addPatient = async () => {
    await fetch("https://clinic-api-yg3y.onrender.com/patients", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name,
        age: Number(age),
        disease
      })
    });

    getPatients(); // refresh list
  };

  const deletePatient = async (id) => {
    await fetch(`https://clinic-api-yg3y.onrender.com/patients/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    getPatients(); // refresh list
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center p-6">

      {/* LOGIN SCREEN */}
    {!token ? (
      <div className="bg-white p-6 rounded-2xl shadow-lg w-80 flex flex-col gap-3">

        <h2 className="text-xl font-semibold text-center">Login</h2>

        <input
          placeholder="Username"
          className="border p-2 rounded-lg"
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="border p-2 rounded-lg"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={login}
          className="bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg"
        >
          Login
        </button>

      </div>
    ) : (

        /* DASHBOARD */
        <div className="max-w-xl w-full bg-white p-6 rounded-2xl shadow-lg">

          <h1 className="text-3xl font-bold mb-6 text-center text-blue-600">
            Clinic Dashboard
          </h1>

          <div className="flex gap-3 mb-6 justify-center">

            <button
              onClick={getPatients}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
            >
              Load Patients
            </button>

            <button
              onClick={getAppointments}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg"
            >
              Load Appointments
            </button>

            <button
              onClick={() => setToken("")}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              Logout
            </button>
          </div>

          <h2 className="text-lg font-semibold mb-2">Add Patient</h2>

          <div className="flex flex-col gap-3 mb-6">
            <input
              className="border p-2 rounded-lg"
              placeholder="Name"
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="border p-2 rounded-lg"
              placeholder="Age"
              onChange={(e) => setAge(e.target.value)}
            />
            <input
              className="border p-2 rounded-lg"
              placeholder="Disease"
              onChange={(e) => setDisease(e.target.value)}
            />

            <button
              onClick={addPatient}
              className="bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-lg"
            >
              Add Patient
            </button>
          </div>

          <h2 className="text-lg font-semibold mb-2">Select Doctor</h2>

          <select
            className="border p-2 rounded-lg w-full mb-4"
            onChange={(e) => setSelectedDoctor(e.target.value)}
          >
            <option value="">Select Doctor</option>

            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.specialization})
              </option>
            ))}
          </select>

          <h2 className="text-lg font-semibold mb-2">Select Patient</h2>

          <select
            className="border p-2 rounded-lg w-full mb-4"
            onChange={(e) => setSelectedPatient(e.target.value)}
          >
            <option value="">Select Patient</option>

            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <input
            type="datetime-local"
            className="border p-2 rounded-lg w-full mb-4"
            onChange={(e) => setDate(e.target.value)}
          />

          <button
            onClick={createAppointment}
            className="bg-indigo-500 text-white px-4 py-2 rounded-lg w-full"
          >
            Book Appointment
          </button>

          <ul className="space-y-3 mt-6">
            {patients.map((p) => (
              <li
                key={p.id}
                className="bg-gray-50 p-4 rounded-lg shadow-sm flex justify-between items-center"
              >
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-sm text-gray-500">{p.disease}</p>
                </div>

                <button
                  onClick={() => deletePatient(p.id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>

          <h2 className="mt-6 font-semibold">Appointments</h2>

          <ul className="space-y-2">
            {appointments.map((a) => (
              <li
                key={a.id}
                className="flex justify-between bg-gray-50 p-3 rounded"
              >
                <span>
                  {a.patient} | {a.doctor} | {a.date}
                </span>

                <button
                  onClick={() => deleteAppointment(a.id)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>

        </div>
      )}
    </div>
  );
}