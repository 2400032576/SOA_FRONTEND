import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { X, ShieldCheck, Key, UserCheck, UtensilsCrossed, User, Bike, Shield } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, decodedToken, switchUser, register, allUsers } = useAuth();
  const [tab, setTab] = useState<'SWITCH' | 'REGISTER' | 'JWT_INFO'>('SWITCH');

  // Registration form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [restaurantId, setRestaurantId] = useState('rest-001');
  const [registrationError, setRegistrationError] = useState('');

  if (!isOpen) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    setRegistrationError('');
    try {
      await register(name, email, role, role === 'RESTAURANT_OPERATOR' ? restaurantId : undefined);
      onClose();
    } catch (error) {
      setRegistrationError(error instanceof Error ? error.message : 'Account registration failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-500 rounded-xl">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">QuickBite Authentication</h3>
              <p className="text-xs text-slate-300">JWT Token & Role-Based Access Control</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3">
          <button
            onClick={() => setTab('SWITCH')}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition ${
              tab === 'SWITCH'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Switch Persona
          </button>
          <button
            onClick={() => setTab('REGISTER')}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition ${
              tab === 'REGISTER'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            New Account
          </button>
          <button
            onClick={() => setTab('JWT_INFO')}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition ${
              tab === 'JWT_INFO'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Decoded JWT Token
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {tab === 'SWITCH' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Instantly switch between testing personas to experience both the consumer order orchestration and restaurant partner management views:
              </p>
              <div className="space-y-2.5">
                {allUsers.map(u => {
                  const isActive = user?.user_id === u.user_id;
                  const isOperator = u.role === 'RESTAURANT_OPERATOR';
                  return (
                    <div
                      key={u.user_id}
                      onClick={() => {
                        switchUser(u.user_id);
                        onClose();
                      }}
                      className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                        isActive
                          ? 'border-orange-500 bg-orange-50/60 ring-2 ring-orange-500/20'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                            u.role === 'ADMIN'
                              ? 'bg-purple-100 text-purple-800'
                              : u.role === 'DELIVERY_PARTNER'
                              ? 'bg-sky-100 text-sky-800'
                              : isOperator
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}
                        >
                          {u.role === 'ADMIN' ? <Shield className="w-5 h-5" /> :
                           u.role === 'DELIVERY_PARTNER' ? <Bike className="w-5 h-5" /> :
                           isOperator ? <UtensilsCrossed className="w-5 h-5" /> : 
                           <User className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">{u.name}</span>
                            {isActive && (
                              <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                <UserCheck className="w-3 h-3" /> Active
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">{u.email}</p>
                          <div className="mt-1">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                                u.role === 'ADMIN'
                                  ? 'bg-purple-100 text-purple-700'
                                  : u.role === 'DELIVERY_PARTNER'
                                  ? 'bg-sky-100 text-sky-700'
                                  : isOperator
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {u.role.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button className="text-xs font-semibold text-orange-600 bg-white border border-orange-200 hover:bg-orange-500 hover:text-white px-3 py-1.5 rounded-lg transition">
                        Select
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'REGISTER' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Maria Gonzalez"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. maria@restaurant.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
                >
                  <option value="CUSTOMER">Customer (Browse & Order)</option>
                  <option value="RESTAURANT_OPERATOR">Restaurant Operator (Manage Menus & Orders)</option>
                  <option value="DELIVERY_PARTNER">Delivery Partner (Courier & Live GPS)</option>
                  <option value="ADMIN">Platform Administrator (Business Intelligence & Controls)</option>
                </select>
              </div>

              {role === 'RESTAURANT_OPERATOR' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Restaurant</label>
                  <select
                    value={restaurantId}
                    onChange={e => setRestaurantId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
                  >
                    <option value="rest-001">FlameGrill Gourmet Burgers</option>
                    <option value="rest-002">Bella Napoli Trattoria</option>
                    <option value="rest-003">Tokyo Express Ramen & Sushi</option>
                    <option value="rest-004">Spice Symphony Kitchen</option>
                    <option value="rest-005">GreenBite Superfood Bowls</option>
                    <option value="rest-006">Taco Fiesta Cantina</option>
                  </select>
                </div>
              )}

              {registrationError && <p className="text-xs text-red-600">{registrationError}</p>}

              <button
                type="submit"
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl text-sm transition shadow-md shadow-orange-500/20"
              >
                Create Account & Issue JWT
              </button>
            </form>
          )}

          {tab === 'JWT_INFO' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-amber-500" /> Active Session Token
                </span>
                <span className="text-emerald-600 font-medium">Valid • HS256</span>
              </div>

              <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-xs overflow-x-auto">
                <div className="text-amber-400 mb-1 font-semibold">// Decoded Payload Claims:</div>
                <pre>{JSON.stringify(decodedToken, null, 2)}</pre>
              </div>

              <div className="p-3 bg-slate-100 rounded-xl text-xs space-y-1">
                <div className="font-semibold text-slate-700">Token Issuer:</div>
                <div className="text-slate-500 font-mono">{decodedToken?.iss || 'quickbite-auth-service'}</div>
                <div className="font-semibold text-slate-700 mt-2">Expiration:</div>
                <div className="text-slate-500">
                  {decodedToken?.exp
                    ? new Date(decodedToken.exp * 1000).toLocaleString()
                    : 'N/A'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
