import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, onSnapshot, query, orderBy } from "firebase/firestore";
import { 
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, 
  onAuthStateChanged, signOut 
} from "firebase/auth";
import { ShoppingCart, ArrowRight, User, Package, LogOut, CheckCircle } from 'lucide-react';

const auth = getAuth();

function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [showModal, setShowModal] = useState(null);
  const [orderQty, setOrderQty] = useState(1);
  const [cust, setCust] = useState({ name: '', phone: '', address: '', pincode: '' });
  const [form, setForm] = useState({ name: '', price: '', img: '' });

  const MASTER_ADMIN_PASS = "Njsarkar2005";

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => setUser(u));
    const unsubProd = onSnapshot(collection(db, "products"), (s) => {
      setProducts(s.docs.map(d => ({ ...d.data(), id: d.id })));
    });
    return () => { unsubAuth(); unsubProd(); };
  }, []);

  // Fetch orders only for Admin
  useEffect(() => {
    if (isLoggedIn) {
      const q = query(collection(db, "orders"), orderBy("timestamp", "desc"));
      const unsubOrders = onSnapshot(q, (s) => {
        setOrders(s.docs.map(d => ({ ...d.data(), id: d.id })));
      });
      return unsubOrders;
    }
  }, [isLoggedIn]);

  const handleAuth = async () => {
    try {
      if (authMode === 'signup') await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch (err) { alert("Auth Error: " + err.message); }
  };

  const placeOrder = async (p) => {
    if(!cust.name || !cust.phone || !cust.address || !cust.pincode) return alert("Please fill all delivery details!");
    try {
      await addDoc(collection(db, "orders"), {
        productName: p.name,
        price: p.price,
        quantity: orderQty,
        total: p.price * orderQty,
        customerName: cust.name,
        customerPhone: cust.phone,
        address: cust.address,
        pincode: cust.pincode,
        userEmail: user.email,
        status: "Pending",
        timestamp: new Date()
      });
      alert("Order Placed Successfully! We will contact you soon.");
      setShowModal(null);
    } catch (err) { alert("Order Failed: " + err.message); }
  };

  const scrollToProducts = () => {
    document.getElementById('store').scrollIntoView({ behavior: 'smooth' });
  };

  if (!user) {
    return (
      <div style={fullPageCenter}>
        <div style={glassBox}>
          <h1 style={{color: '#d4af37', letterSpacing: '3px'}}>BORN BEAUTY</h1>
          <p style={{fontSize: '12px', color: '#888', marginBottom: '20px'}}>Please Login to Experience Glamour</p>
          <input placeholder="Email" style={inputS} onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" style={inputS} onChange={e => setPassword(e.target.value)} />
          <button onClick={handleAuth} style={goldBtn}>{authMode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}</button>
          <p onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} style={toggleLink}>
            {authMode === 'login' ? "Don't have an account? Sign Up" : "Already a member? Login"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#0a0a0a', minHeight: '100vh', color: '#fff', fontFamily: 'serif' }}>
      <nav style={navS}>
        <h2 style={{ color: '#d4af37', margin: 0, letterSpacing: '3px' }}>BORN BEAUTY</h2>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <span style={{fontSize: '12px', color: '#aaa'}}>{user.email}</span>
          <button onClick={() => setIsAdmin(!isAdmin)} style={adminLink}>{isAdmin ? 'Back to Store' : 'Admin Area'}</button>
          <LogOut size={18} style={{cursor:'pointer'}} onClick={() => signOut(auth)} />
        </div>
      </nav>

      {!isAdmin ? (
        <>
          <header style={heroS}>
            <h1 style={{ fontSize: 'clamp(40px, 8vw, 70px)', marginBottom: '10px' }}>Redefining Everyday Glam</h1>
            <p style={{ color: '#d4af37', letterSpacing: '4px', fontSize: '14px' }}>PREMIUM MAKEUP PRODUCTS</p>
            <button onClick={scrollToProducts} style={exploreBtn}>EXPLORE NOW <ArrowRight size={18} /></button>
          </header>

          <div id="store" style={{ padding: '80px 8%' }}>
            <h2 style={{textAlign:'center', marginBottom: '50px', borderBottom: '1px solid #d4af37', display:'inline-block'}}>Our Collection</h2>
            <div style={gridS}>
              {products.map(p => (
                <div key={p.id} style={cardS}>
                  <img src={p.img} style={imgS} alt={p.name} />
                  <h4 style={{marginTop: '15px'}}>{p.name}</h4>
                  <p style={{ color: '#d4af37', fontWeight: 'bold' }}>₹{p.price}</p>
                  <button onClick={() => setShowModal(p)} style={buyBtn}>ORDER NOW</button>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div style={{ padding: '50px 8%' }}>
          {!isLoggedIn ? (
            <div style={{maxWidth: '400px', margin: '0 auto', textAlign: 'center'}}>
              <h3>Admin Security Check</h3>
              <input type="password" placeholder="Admin Password" style={inputS} onChange={e => setAdminPass(e.target.value)} />
              <button onClick={() => adminPass === MASTER_ADMIN_PASS ? setIsLoggedIn(true) : alert("Wrong Password")} style={goldBtn}>Access Dashboard</button>
            </div>
          ) : (
            <div>
              <h2 style={{color: '#d4af37'}}>Admin Dashboard</h2>
              <div style={{display:'flex', gap:'40px', flexWrap:'wrap'}}>
                <div style={{flex: 1, minWidth: '300px', background: '#111', padding: '20px'}}>
                  <h3>Add New Product</h3>
                  <input placeholder="Product Name" style={inputS} onChange={e => setForm({...form, name: e.target.value})} />
                  <input placeholder="Price" style={inputS} onChange={e => setForm({...form, price: e.target.value})} />
                  <input placeholder="Image Link" style={inputS} onChange={e => setForm({...form, img: e.target.value})} />
                  <button onClick={() => addDoc(collection(db, "products"), form)} style={goldBtn}>Publish Product</button>
                </div>
                <div style={{flex: 2, minWidth: '300px', background: '#111', padding: '20px'}}>
                  <h3>Customer Orders ({orders.length})</h3>
                  <div style={{maxHeight: '400px', overflowY: 'auto'}}>
                    {orders.map(o => (
                      <div key={o.id} style={{borderBottom: '1px solid #333', padding: '10px 0', fontSize: '13px'}}>
                        <p><b>Product:</b> {o.productName} (x{o.quantity}) - ₹{o.total}</p>
                        <p><b>Customer:</b> {o.customerName} | {o.customerPhone}</p>
                        <p><b>Address:</b> {o.address}, {o.pincode}</p>
                        <p style={{color: '#888'}}>Ordered by: {o.userEmail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div style={overlayS}>
          <div style={modalS}>
            <h3 style={{color: '#d4af37', marginTop: 0}}>Checkout Details</h3>
            <input placeholder="Full Name" style={inputS} onChange={e => setCust({...cust, name: e.target.value})} />
            <input placeholder="WhatsApp/Phone Number" style={inputS} onChange={e => setCust({...cust, phone: e.target.value})} />
            <textarea placeholder="Complete Address" style={{...inputS, height:'70px'}} onChange={e => setCust({...cust, address: e.target.value})} />
            <input placeholder="Pincode" style={inputS} onChange={e => setCust({...cust, pincode: e.target.value})} />
            <div style={{marginBottom: '15px'}}>Quantity: <input type="number" value={orderQty} min="1" onChange={e => setOrderQty(e.target.value)} style={{background:'#000', color:'#fff', border:'1px solid #333', width:'50px'}} /></div>
            <button onClick={() => placeOrder(showModal)} style={goldBtn}>PLACE ORDER</button>
            <button onClick={() => setShowModal(null)} style={cancelBtn}>Go Back</button>
          </div>
        </div>
      )}

      <footer style={footS}>
        <p>Email: <b>bornbeautyofficial@gmail.com</b></p>
        <div style={{fontSize: '11px', color: '#555', marginTop: '10px', maxWidth: '600px', margin: '10px auto'}}>
          *Terms & Conditions: Products once sold cannot be returned due to hygiene reasons. 
          Standard shipping takes 3-7 business days. Security of customer data is our priority.
        </div>
      </footer>
    </div>
  );
}

// STYLES OBJECTS
const fullPageCenter = { height: '100vh', background: '#0a0a0a', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#fff', fontFamily: 'serif' };
const glassBox = { background: '#111', padding: '40px', borderRadius: '2px', border: '1px solid #d4af37', textAlign: 'center', width: '350px' };
const inputS = { width: '100%', padding: '12px', marginBottom: '15px', background: '#000', border: '1px solid #333', color: '#fff', outline: 'none', boxSizing: 'border-box' };
const goldBtn = { width: '100%', padding: '12px', background: '#d4af37', color: '#000', border: 'none', fontWeight: 'bold', cursor: 'pointer', letterSpacing: '1px' };
const toggleLink = { cursor: 'pointer', marginTop: '20px', fontSize: '12px', color: '#d4af37' };
const navS = { padding: '20px 8%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.95)', borderBottom: '1px solid #222', sticky: 'top' };
const adminLink = { background: 'none', border: '1px solid #d4af37', color: '#d4af37', padding: '5px 10px', cursor: 'pointer', fontSize: '11px' };
const heroS = { height: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', background: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url("https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1350&q=80")', backgroundSize: 'cover', backgroundPosition: 'center' };
const exploreBtn = { marginTop: '30px', background: '#d4af37', border: 'none', padding: '15px 40px', color: '#000', fontWeight: 'bold', cursor: 'pointer', display:'flex', alignItems:'center', gap:'10px' };
const gridS = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '40px' };
const cardS = { background: '#111', padding: '20px', textAlign: 'center', border: '1px solid #222', transition: '0.3s' };
const imgS = { width: '100%', height: '300px', objectFit: 'cover' };
const buyBtn = { width: '100%', padding: '12px', background: 'transparent', border: '1px solid #d4af37', color: '#d4af37', cursor: 'pointer', marginTop: '15px' };
const overlayS = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.95)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 };
const modalS = { background: '#111', padding: '40px', width: '380px', border: '1px solid #d4af37' };
const cancelBtn = { background: 'none', border: 'none', color: '#666', width: '100%', marginTop: '15px', cursor: 'pointer' };
const footS = { padding: '60px 8%', textAlign: 'center', borderTop: '1px solid #222', background: '#000' };

export default App;