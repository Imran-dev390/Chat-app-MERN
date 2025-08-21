// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// //import AdminLogin from './src/pages/AdminLogin';
// //import Dashboard from './src/pages/Dashboard';
// //import CreateUser from './src/pages/CreateUser';
// //import CreateProperty from './src/pages/CreateProperty';
// //import CreateLease from './src/pages/CreateLease';
// //import LeaseOverview from './src/pages/LeaseOverview';
// import Navbar from './components/Navbar';
// import AdminLogin from './pages/AdminLogin';
// import Dashboard from './pages/Dashboard';
// import CreateUser from './pages/CreateUser';
// import CreateLease from './pages/CreateLease';
// import LeaseOverview from './pages/LeaseOveriew';
// import CreateProperty from './pages/CreateProperty';
// //import Navbar from './src/components/Navbar';
// function App() {
//   return (
//     <Router>
//       <Navbar />
//       <Routes>
//         <Route path="/" element={<AdminLogin />} />
//         <Route path="/dashboard" element={<Dashboard />} />
//         <Route path="/create-user" element={<CreateUser />} />
//         <Route path="/create-property" element={<CreateProperty />} />
//         <Route path="/create-lease" element={<CreateLease />} />
//         <Route path="/leases" element={<LeaseOverview />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;




















import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ChatPage from './pages/ChatPage';
function App() {
  //const {user} = useContext(ValidateContext);
  return (
   <ChatPage/>
  );
}

export default App;
