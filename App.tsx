import React, { useState, useEffect, useRef } from 'react';
import { Station, Upgrade, Tab, Task } from './types';
import StationCard from './components/StationCard';
import { Coins, ArrowUpCircle, Users, Store, Zap, ClipboardList, CheckCircle2, Trophy, LockKeyhole, X } from 'lucide-react';

// Initial Game Data
const INITIAL_STATIONS: Station[] = [
  { id: 'lemonade', name: 'Lemonade Stand', emoji: '🍋', baseCost: 5, baseRevenue: 1, durationMs: 1500, level: 1, unlocked: true, automated: false, progress: 0, isCooking: false, revenueMultiplier: 1, speedMultiplier: 1 },
  { id: 'hotdog', name: 'Hot Dog Cart', emoji: '🌭', baseCost: 500, baseRevenue: 25, durationMs: 3000, level: 0, unlocked: false, automated: false, progress: 0, isCooking: false, revenueMultiplier: 1, speedMultiplier: 1 },
  // Burger baseCost set to 250 as requested
  { id: 'burger', name: 'Burger Joint', emoji: '🍔', baseCost: 250, baseRevenue: 150, durationMs: 5000, level: 0, unlocked: false, automated: false, progress: 0, isCooking: false, revenueMultiplier: 1, speedMultiplier: 1 },
  { id: 'pizza', name: 'Pizza Shop', emoji: '🍕', baseCost: 25000, baseRevenue: 800, durationMs: 8000, level: 0, unlocked: false, automated: false, progress: 0, isCooking: false, revenueMultiplier: 1, speedMultiplier: 1 },
  { id: 'sushi', name: 'Sushi Bar', emoji: '🍣', baseCost: 100000, baseRevenue: 4000, durationMs: 12000, level: 0, unlocked: false, automated: false, progress: 0, isCooking: false, revenueMultiplier: 1, speedMultiplier: 1 },
];

// Reduced costs for early game upgrades
const INITIAL_UPGRADES: Upgrade[] = [
  // Lemonade
  { id: 'auto_lemonade', name: 'Hire Manager: Timmy', cost: 100, type: 'AUTO', targetStationId: 'lemonade', purchased: false, description: 'Lemonade Stand cooks automatically' },
  { id: 'profit_lemonade_1', name: 'Better Lemons', cost: 250, type: 'PROFIT', targetStationId: 'lemonade', value: 2, purchased: false, description: 'x2 Profit for Lemonade' },
  { id: 'speed_lemonade_1', name: 'Fast Squeezer', cost: 500, type: 'SPEED', targetStationId: 'lemonade', value: 2, purchased: false, description: 'x2 Speed for Lemonade' },
  
  // Hot Dog
  { id: 'auto_hotdog', name: 'Hire Manager: Bob', cost: 2500, type: 'AUTO', targetStationId: 'hotdog', purchased: false, description: 'Hot Dog Cart cooks automatically' },
  { id: 'profit_hotdog_1', name: 'Premium Sausages', cost: 5000, type: 'PROFIT', targetStationId: 'hotdog', value: 2, purchased: false, description: 'x2 Profit for Hot Dogs' },
  
  // Burger (New)
  { id: 'auto_burger', name: 'Hire Manager: Sarah', cost: 5000, type: 'AUTO', targetStationId: 'burger', purchased: false, description: 'Burger Joint cooks automatically' },
  { id: 'profit_burger_1', name: 'Secret Sauce', cost: 1500, type: 'PROFIT', targetStationId: 'burger', value: 2, purchased: false, description: 'x2 Profit for Burgers' },
  { id: 'speed_burger_1', name: 'Grill Master', cost: 2500, type: 'SPEED', targetStationId: 'burger', value: 2, purchased: false, description: 'x2 Speed for Burgers' },
  { id: 'profit_burger_2', name: 'Gourmet Buns', cost: 10000, type: 'PROFIT', targetStationId: 'burger', value: 3, purchased: false, description: 'x3 Profit for Burgers' },

  // Global
  { id: 'global_profit', name: 'Golden Spatula', cost: 100000, type: 'PROFIT', targetStationId: 'ALL', value: 1.5, purchased: false, description: 'x1.5 Profit for ALL stations' },
];

const INITIAL_TASKS: Task[] = [
  // Tier 1: Lemonade
  { id: 'task_1', description: 'Reach Level 10 on Lemonade Stand', type: 'LEVEL_REACHED', targetStationId: 'lemonade', targetValue: 10, rewardMultiplier: 2, isCompleted: false, isClaimed: false },
  { id: 'task_2', description: 'Unlock the Hot Dog Cart', type: 'STATION_UNLOCKED', targetStationId: 'hotdog', targetValue: 1, rewardMultiplier: 2, isCompleted: false, isClaimed: false },
  
  // Tier 2: Hot Dog & Burger
  { id: 'task_3', description: 'Reach Level 25 on Lemonade Stand', type: 'LEVEL_REACHED', targetStationId: 'lemonade', targetValue: 25, rewardMultiplier: 2, isCompleted: false, isClaimed: false },
  { id: 'task_4', description: 'Unlock the Burger Joint ($250)', type: 'STATION_UNLOCKED', targetStationId: 'burger', targetValue: 1, rewardMultiplier: 3, isCompleted: false, isClaimed: false },
  
  // Tier 3: Burger Progression (New)
  { id: 'task_5', description: 'Reach Level 10 on Burger Joint', type: 'LEVEL_REACHED', targetStationId: 'burger', targetValue: 10, rewardMultiplier: 2, isCompleted: false, isClaimed: false },
  { id: 'task_6', description: 'Reach Level 25 on Hot Dog Cart', type: 'LEVEL_REACHED', targetStationId: 'hotdog', targetValue: 25, rewardMultiplier: 2, isCompleted: false, isClaimed: false },
  { id: 'task_7', description: 'Reach Level 25 on Burger Joint', type: 'LEVEL_REACHED', targetStationId: 'burger', targetValue: 25, rewardMultiplier: 3, isCompleted: false, isClaimed: false },
  
  // Tier 4: Advanced
  { id: 'task_8', description: 'Reach Level 50 on Lemonade Stand', type: 'LEVEL_REACHED', targetStationId: 'lemonade', targetValue: 50, rewardMultiplier: 2, isCompleted: false, isClaimed: false },
  { id: 'task_9', description: 'Reach Level 50 on Burger Joint', type: 'LEVEL_REACHED', targetStationId: 'burger', targetValue: 50, rewardMultiplier: 5, isCompleted: false, isClaimed: false },
  { id: 'task_10', description: 'Unlock the Pizza Shop', type: 'STATION_UNLOCKED', targetStationId: 'pizza', targetValue: 1, rewardMultiplier: 5, isCompleted: false, isClaimed: false },
  { id: 'task_11', description: 'Reach Level 100 on Lemonade', type: 'LEVEL_REACHED', targetStationId: 'lemonade', targetValue: 100, rewardMultiplier: 10, isCompleted: false, isClaimed: false },
];

const SAVE_KEY = 'foodventure_save_v1';
const ADMIN_CODE = '23092011';

const App: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [money, setMoney] = useState<number>(0);
  const [stations, setStations] = useState<Station[]>(INITIAL_STATIONS);
  const [upgrades, setUpgrades] = useState<Upgrade[]>(INITIAL_UPGRADES);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [globalMultiplier, setGlobalMultiplier] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<Tab>('stations');
  
  // Admin State
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminInput, setAdminInput] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminMoneyVal, setAdminMoneyVal] = useState('');
  const [adminMultVal, setAdminMultVal] = useState('');
  
  // Ref to track time for delta calculation
  const lastTickRef = useRef<number>(Date.now());
  const saveIntervalRef = useRef<any>(null);

  // --- Load Game ---
  useEffect(() => {
    try {
      const savedData = localStorage.getItem(SAVE_KEY);
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setMoney(parsed.money ?? 0);
        setGlobalMultiplier(parsed.globalMultiplier ?? 1);
        
        // Merge saved stations with initial to handle structure updates
        if (parsed.stations) {
          setStations(prev => prev.map(s => {
            const savedS = parsed.stations.find((ps: any) => ps.id === s.id);
            
            // Enforce Lemonade baseCost change (Fixes user issue "Too expensive", now 5$)
            if (s.id === 'lemonade' && savedS) {
               return { ...s, ...savedS, baseCost: 5, isCooking: savedS.automated ? true : false };
            }

            // Enforce Burger baseCost change (Previous request: 250)
            if (s.id === 'burger' && savedS) {
               return { ...s, ...savedS, baseCost: 250, isCooking: savedS.automated ? true : false };
            }
            return savedS ? { ...s, ...savedS, isCooking: savedS.automated ? true : false } : s; 
          }));
        }
        
        if (parsed.upgrades) {
          // Merge upgrades: keep purchased state of old ones, add new ones
          setUpgrades(prev => {
             const merged = [...prev];
             parsed.upgrades.forEach((savedU: Upgrade) => {
               const idx = merged.findIndex(u => u.id === savedU.id);
               if (idx !== -1) {
                 merged[idx] = { ...merged[idx], purchased: savedU.purchased };
               }
             });
             return merged;
          });
        }

        if (parsed.tasks) {
          setTasks(prev => {
             const merged = [...prev];
             parsed.tasks.forEach((savedTask: Task) => {
                const idx = merged.findIndex(t => t.id === savedTask.id);
                if (idx !== -1) {
                  merged[idx] = { ...merged[idx], isCompleted: savedTask.isCompleted, isClaimed: savedTask.isClaimed };
                }
             });
             return merged;
          });
        }
      }
    } catch (e) {
      console.error("Failed to load save", e);
    } finally {
      setIsLoaded(true);
      lastTickRef.current = Date.now();
    }
  }, []);

  // --- Auto Save Loop ---
  useEffect(() => {
    if (!isLoaded) return;

    saveIntervalRef.current = setInterval(() => {
      const stateToSave = {
        money,
        stations,
        upgrades,
        tasks,
        globalMultiplier,
        lastSaveTime: Date.now()
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(stateToSave));
    }, 5000); 

    return () => clearInterval(saveIntervalRef.current);
  }, [isLoaded, money, stations, upgrades, tasks, globalMultiplier]);

  // Reduced scaling factor from 1.07 to 1.05
  const getUpgradeCost = (baseCost: number, level: number) => {
    if (level === 0) return baseCost;
    return Math.floor(baseCost * Math.pow(1.05, level));
  };

  const calculateRevenue = (station: Station) => {
    return station.baseRevenue * station.level * station.revenueMultiplier * globalMultiplier;
  };

  // --- Game Loop ---
  useEffect(() => {
    if (!isLoaded) return;

    const tickRate = 50; 
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setStations(prevStations => {
        let moneyEarned = 0;
        const newStations = prevStations.map(station => {
          if (!station.unlocked) return station;

          if (station.isCooking) {
            const duration = station.durationMs / station.speedMultiplier;
            const progressIncrement = (delta / duration) * 100;
            let newProgress = station.progress + progressIncrement;

            if (newProgress >= 100) {
              moneyEarned += calculateRevenue(station);
              
              if (station.automated) {
                newProgress = newProgress % 100;
                return { ...station, progress: newProgress, isCooking: true };
              } else {
                return { ...station, progress: 0, isCooking: false };
              }
            }
            return { ...station, progress: newProgress };
          } else if (station.automated) {
            return { ...station, isCooking: true };
          }
          
          return station;
        });

        if (moneyEarned > 0) {
          setMoney(prev => prev + moneyEarned);
        }

        return newStations;
      });

    }, tickRate);

    return () => clearInterval(interval);
  }, [isLoaded, globalMultiplier]);

  // --- Logic Handlers ---

  const checkTaskCompletion = (currentStations: Station[]) => {
    setTasks(prevTasks => {
      let hasUpdates = false;
      const newTasks = prevTasks.map(task => {
        if (task.isCompleted) return task;

        const station = currentStations.find(s => s.id === task.targetStationId);
        if (!station) return task;

        let completed = false;
        if (task.type === 'LEVEL_REACHED' && station.level >= task.targetValue) {
          completed = true;
        } else if (task.type === 'STATION_UNLOCKED' && station.unlocked) {
          completed = true;
        }

        if (completed) {
          hasUpdates = true;
          return { ...task, isCompleted: true };
        }
        return task;
      });
      return hasUpdates ? newTasks : prevTasks;
    });
  };

  const handleClaimTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task || !task.isCompleted || task.isClaimed) return;

    setGlobalMultiplier(prev => prev * task.rewardMultiplier);
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, isClaimed: true } : t));
  };

  const handleCook = (id: string) => {
    setStations(prev => prev.map(s => {
      if (s.id === id && !s.isCooking) {
        return { ...s, isCooking: true };
      }
      return s;
    }));
  };

  const handleLevelUp = (id: string) => {
    let newStations = [...stations];
    
    setStations(prev => {
      const updated = prev.map(s => {
        if (s.id !== id) return s;
        
        const cost = getUpgradeCost(s.baseCost, s.level);
        if (money >= cost) {
           return { ...s, level: s.level + 1, unlocked: true };
        }
        return s;
      });
      newStations = updated;
      return updated;
    });

    const station = stations.find(s => s.id === id);
    if (station) {
      const cost = getUpgradeCost(station.baseCost, station.level);
      if (money >= cost) {
        setMoney(m => m - cost);
        const sIndex = newStations.findIndex(s => s.id === id);
        if(sIndex !== -1) {
             newStations[sIndex].level += 1;
             checkTaskCompletion(newStations);
        }
      }
    }
  };

  const handleBuyUpgrade = (upgradeId: string) => {
    const upgrade = upgrades.find(u => u.id === upgradeId);
    if (!upgrade || upgrade.purchased || money < upgrade.cost) return;

    setMoney(m => m - upgrade.cost);
    setUpgrades(prev => prev.map(u => u.id === upgradeId ? { ...u, purchased: true } : u));

    setStations(prev => prev.map(s => {
      if (upgrade.targetStationId === 'ALL' || s.id === upgrade.targetStationId) {
        if (upgrade.type === 'AUTO') return { ...s, automated: true, isCooking: true };
        if (upgrade.type === 'PROFIT') return { ...s, revenueMultiplier: s.revenueMultiplier * (upgrade.value || 1) };
        if (upgrade.type === 'SPEED') return { ...s, speedMultiplier: s.speedMultiplier * (upgrade.value || 1) };
      }
      return s;
    }));
  };

  const handleAdminAuth = () => {
    if (adminInput === ADMIN_CODE) {
      setIsAdminUnlocked(true);
      setAdminMoneyVal(money.toString());
      setAdminMultVal(globalMultiplier.toString());
    } else {
      alert("Invalid Access Code");
      setAdminInput('');
    }
  };

  const handleAdminUpdate = () => {
    const newMoney = parseFloat(adminMoneyVal);
    const newMult = parseFloat(adminMultVal);
    
    if (!isNaN(newMoney)) setMoney(newMoney);
    if (!isNaN(newMult)) setGlobalMultiplier(newMult);
    
    setShowAdminModal(false);
  };

  const formatMoney = (amount: number) => {
    if (amount >= 1000000000) return (amount / 1000000000).toFixed(2) + 'B';
    if (amount >= 1000000) return (amount / 1000000).toFixed(2) + 'M';
    if (amount >= 1000) return (amount / 1000).toFixed(2) + 'k';
    return Math.floor(amount).toString();
  };

  if (!isLoaded) return <div className="h-screen flex items-center justify-center bg-gray-50 text-gray-400">Loading Chef Data...</div>;

  return (
    <div className="max-w-md mx-auto h-screen bg-gray-50 flex flex-col shadow-2xl overflow-hidden relative">
      
      {/* Admin Modal */}
      {showAdminModal && (
        <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
           <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-in fade-in zoom-in duration-300">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                  <LockKeyhole className="w-6 h-6 text-orange-500" />
                  Admin Panel
                </h2>
                <button onClick={() => setShowAdminModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {!isAdminUnlocked ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500">Enter access code to unlock developer tools.</p>
                  <input 
                    type="password" 
                    value={adminInput}
                    onChange={(e) => setAdminInput(e.target.value)}
                    placeholder="Enter Code"
                    className="w-full bg-gray-100 border border-gray-300 rounded-lg p-3 text-center tracking-widest font-mono focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                  <button 
                    onClick={handleAdminAuth}
                    className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors"
                  >
                    UNLOCK
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase">Set Money</label>
                    <input 
                      type="number"
                      value={adminMoneyVal}
                      onChange={(e) => setAdminMoneyVal(e.target.value)}
                      className="w-full bg-gray-100 border border-gray-300 rounded-lg p-3 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase">Set Profit Multiplier</label>
                     <input 
                      type="number"
                      value={adminMultVal}
                      onChange={(e) => setAdminMultVal(e.target.value)}
                      className="w-full bg-gray-100 border border-gray-300 rounded-lg p-3 font-mono"
                    />
                  </div>
                  <button 
                    onClick={handleAdminUpdate}
                    className="w-full bg-green-500 text-white py-3 rounded-lg font-bold hover:bg-green-600 transition-colors shadow-lg shadow-green-200"
                  >
                    APPLY CHANGES
                  </button>
                </div>
              )}
           </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white p-4 border-b border-gray-200 z-10 shadow-sm flex-shrink-0">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Store className="w-6 h-6 text-orange-500" />
            FoodVenture
          </h1>
          <div className="flex gap-2 items-center">
            {globalMultiplier > 1 && (
               <div className="flex items-center gap-1 bg-purple-100 text-purple-700 px-2 py-1 rounded-lg text-xs font-bold animate-pulse">
                  <Zap className="w-3 h-3" />
                  x{globalMultiplier}
               </div>
            )}
            <button 
              onClick={() => setShowAdminModal(true)}
              className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded hover:bg-gray-200 cursor-pointer transition-colors"
            >
               BETA
            </button>
          </div>
        </div>
        <div className="bg-gray-900 rounded-xl p-4 text-white flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center border-4 border-yellow-600 shadow-inner">
                <Coins className="w-5 h-5 text-yellow-900" />
             </div>
             <div>
               <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Money</p>
               <p className="text-2xl font-black tracking-tight">${formatMoney(money)}</p>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'stations' && (
          <div className="space-y-4 pb-20">
            {stations.map((station, index) => {
              const previousStation = stations[index - 1];
              const isVisible = index === 0 || (previousStation && previousStation.level > 0);
              
              if (!isVisible) return null;

              return (
                <StationCard
                  key={station.id}
                  station={station}
                  canAffordLevelUp={money >= getUpgradeCost(station.baseCost, station.level)}
                  onLevelUp={handleLevelUp}
                  onCook={handleCook}
                />
              );
            })}
             <div className="h-12 flex items-center justify-center text-gray-400 text-sm">
               More stations coming soon...
            </div>
          </div>
        )}

        {activeTab === 'upgrades' && (
          <div className="space-y-3 pb-20">
            {upgrades.filter(u => !u.purchased).length === 0 && (
              <div className="text-center py-10 text-gray-400">
                <Zap className="w-12 h-12 mx-auto mb-2 opacity-20" />
                <p>All upgrades purchased!</p>
              </div>
            )}
            {upgrades.map(upgrade => {
              if (upgrade.purchased) return null;
              const station = stations.find(s => s.id === upgrade.targetStationId);
              if (upgrade.targetStationId !== 'ALL' && (!station || station.level === 0)) return null;

              const canAfford = money >= upgrade.cost;

              return (
                <div key={upgrade.id} className="bg-white border-b-4 border-gray-200 p-4 rounded-xl flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl
                        ${upgrade.type === 'AUTO' ? 'bg-blue-500' : upgrade.type === 'PROFIT' ? 'bg-green-500' : 'bg-purple-500'}
                      `}>
                         {upgrade.type === 'AUTO' && <Users className="w-6 h-6" />}
                         {upgrade.type === 'PROFIT' && <ArrowUpCircle className="w-6 h-6" />}
                         {upgrade.type === 'SPEED' && <Zap className="w-6 h-6" />}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800">{upgrade.name}</h4>
                        <p className="text-xs text-gray-500">{upgrade.description}</p>
                      </div>
                   </div>
                   <button
                     onClick={() => handleBuyUpgrade(upgrade.id)}
                     disabled={!canAfford}
                     className={`px-4 py-2 rounded-lg font-bold text-sm border-b-2 active:border-b-0 active:translate-y-[2px] transition-all
                       ${canAfford ? 'bg-green-100 text-green-700 border-green-300 hover:bg-green-200' : 'bg-gray-100 text-gray-400 border-gray-200'}
                     `}
                   >
                     ${formatMoney(upgrade.cost)}
                   </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-3 pb-20">
            {tasks.every(t => t.isClaimed) && (
               <div className="text-center py-10 text-gray-400">
                  <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
                  <p>All tasks completed!</p>
                  <p className="text-sm">You are a master tycoon.</p>
               </div>
            )}
            
            {/* Active Tasks first, then claimed */}
            {tasks.sort((a, b) => (a.isClaimed === b.isClaimed ? 0 : a.isClaimed ? 1 : -1)).map(task => {
               if (task.isClaimed) return null; // Optional: Hide claimed tasks to keep UI clean, or move to bottom
               
               // Let's show completed but unclaimed at top
               return (
                 <div key={task.id} className={`border-b-4 p-4 rounded-xl flex flex-col gap-3 transition-all
                    ${task.isCompleted 
                      ? 'bg-green-50 border-green-200 order-first' 
                      : 'bg-white border-gray-200'}
                 `}>
                    <div className="flex items-start justify-between">
                       <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center
                             ${task.isCompleted ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}
                          `}>
                             {task.isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <ClipboardList className="w-5 h-5" />}
                          </div>
                          <div>
                             <h4 className={`font-bold ${task.isCompleted ? 'text-green-800' : 'text-gray-800'}`}>{task.description}</h4>
                             <p className="text-xs text-gray-500">Reward: <span className="font-bold text-purple-600">x{task.rewardMultiplier} Global Profit</span></p>
                          </div>
                       </div>
                    </div>
                    
                    {task.isCompleted && !task.isClaimed && (
                       <button 
                          onClick={() => handleClaimTask(task.id)}
                          className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg shadow-md animate-bounce"
                       >
                          CLAIM REWARD
                       </button>
                    )}
                 </div>
               );
            })}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-gray-200 p-2 grid grid-cols-3 gap-2 z-20 flex-shrink-0">
        <button
          onClick={() => setActiveTab('stations')}
          className={`flex flex-col items-center justify-center p-3 rounded-xl transition-colors font-bold text-xs sm:text-sm
            ${activeTab === 'stations' ? 'bg-orange-50 text-orange-600' : 'text-gray-400 hover:bg-gray-50'}
          `}
        >
          <Store className={`w-6 h-6 mb-1 ${activeTab === 'stations' ? 'fill-current' : ''}`} />
          Stations
        </button>
        <button
          onClick={() => setActiveTab('upgrades')}
          className={`flex flex-col items-center justify-center p-3 rounded-xl transition-colors font-bold text-xs sm:text-sm relative
            ${activeTab === 'upgrades' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-50'}
          `}
        >
          {upgrades.filter(u => !u.purchased && stations.find(s => s.id === u.targetStationId)?.unlocked).length > 0 && (
             <span className="absolute top-2 right-6 sm:right-10 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
          )}
          <ArrowUpCircle className={`w-6 h-6 mb-1 ${activeTab === 'upgrades' ? 'fill-current' : ''}`} />
          Upgrades
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex flex-col items-center justify-center p-3 rounded-xl transition-colors font-bold text-xs sm:text-sm relative
            ${activeTab === 'tasks' ? 'bg-purple-50 text-purple-600' : 'text-gray-400 hover:bg-gray-50'}
          `}
        >
           {tasks.some(t => t.isCompleted && !t.isClaimed) && (
             <span className="absolute top-2 right-6 sm:right-10 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
          )}
          <ClipboardList className={`w-6 h-6 mb-1 ${activeTab === 'tasks' ? 'fill-current' : ''}`} />
          Tasks
        </button>
      </nav>

    </div>
  );
};

export default App;