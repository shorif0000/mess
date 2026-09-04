import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { INITIAL_ROOMS } from '../data/defaultMessData';
import { fetchCloudData, saveCloudData } from '../services/cloudDb';
import confetti from 'canvas-confetti';

const MessContext = createContext();

const normalizeRooms = (roomList) => {
  if (!Array.isArray(roomList)) return roomList;
  return roomList.map(r => {
    const isRoom08 = r.number === '08' || r.number === '8' || r.number === '08 ';
    if (isRoom08) {
      return {
        ...r,
        capacity: 3,
        ratePerBed: 800,
        description: '৩ জনের রুম (প্রতি বেড ৳৮০০)',
        type: r.type || '2-Bed'
      };
    }

    // Room 07 and all other 2-bed rooms (except Room 08) should remain 2 beds @ ৳1000
    const isRoom07 = r.number === '07' || r.number === '7' || r.number === '07 ';
    if (isRoom07 || (r.type === '2-Bed' && r.capacity === 3)) {
      return {
        ...r,
        capacity: 2,
        ratePerBed: 1000,
        description: '২ জনের রুম (প্রতি বেড ৳১,০০০)',
        type: r.type || '2-Bed'
      };
    }

    return r;
  });
};

export const MessProvider = ({ children }) => {
  const [rooms, setRooms] = useState(() => {
    try {
      const savedRooms = localStorage.getItem('mess_rooms_v1');
      if (savedRooms) {
        return normalizeRooms(JSON.parse(savedRooms));
      }
    } catch (e) {
      console.error('Failed to load rooms from localStorage', e);
    }
    return normalizeRooms(INITIAL_ROOMS);
  });

  // Preserve any existing user data from localStorage
  const [boarders, setBoarders] = useState(() => {
    try {
      const saved = localStorage.getItem('mess_boarders_v2') || localStorage.getItem('mess_boarders_v1');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load boarders from localStorage', e);
    }
    return [];
  });

  const [lastSavedTime, setLastSavedTime] = useState(() => {
    return localStorage.getItem('mess_last_saved_time') || new Date().toLocaleTimeString('bn-BD');
  });

  const [cloudStatus, setCloudStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'error'
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [editingBoarder, setEditingBoarder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Initial cloud fetch on app load
  useEffect(() => {
    let isMounted = true;
    const loadFromCloud = async () => {
      setCloudStatus('syncing');
      const record = await fetchCloudData();
      if (record && isMounted) {
        if (Array.isArray(record.boarders) && record.boarders.length > 0) {
          setBoarders(record.boarders);
        }
        if (Array.isArray(record.rooms) && record.rooms.length > 0) {
          setRooms(normalizeRooms(record.rooms));
        }
        setCloudStatus('synced');
      } else if (isMounted) {
        setCloudStatus('idle');
      }
    };
    loadFromCloud();
    return () => { isMounted = false; };
  }, []);

  // Ensure Room 08 is migrated to 3-Bed capacity @ ৳800 while remaining in 2-Bed section
  useEffect(() => {
    setRooms(prevRooms => normalizeRooms(prevRooms));
  }, []);

  // Auto-sync to JSONBin cloud database whenever boarders or rooms change
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const syncTimer = setTimeout(async () => {
      setCloudStatus('syncing');
      const res = await saveCloudData(boarders, rooms);
      if (res) {
        setCloudStatus('synced');
      } else {
        setCloudStatus('error');
      }
    }, 1200);

    return () => clearTimeout(syncTimer);
  }, [boarders, rooms]);

  // Save to localStorage when boarders state changes
  useEffect(() => {
    try {
      localStorage.setItem('mess_boarders_v2', JSON.stringify(boarders));
      const nowTime = new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
      localStorage.setItem('mess_last_saved_time', nowTime);
      setLastSavedTime(nowTime);
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [boarders]);

  // Save rooms to localStorage when rooms state changes
  useEffect(() => {
    try {
      localStorage.setItem('mess_rooms_v1', JSON.stringify(rooms));
    } catch (e) {
      console.error('Failed to save rooms to localStorage', e);
    }
  }, [rooms]);

  const syncWithCloud = async () => {
    setCloudStatus('syncing');
    const record = await fetchCloudData();
    if (record) {
      if (Array.isArray(record.boarders)) setBoarders(record.boarders);
      if (Array.isArray(record.rooms)) setRooms(normalizeRooms(record.rooms));
      setCloudStatus('synced');
      alert('🎉 অনলাইনের সাথে সমস্ত মেস ডেটা রিয়েল-টাইমে সেভ ও সিঙ্ক করা হয়েছে!');
    } else {
      setCloudStatus('error');
      alert('⚠️ ক্লাউডের সাথে কানেক্ট করতে সমস্যা হয়েছে!');
    }
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch (err) {}
  };

  const updateRoom = (roomId, updatedFields) => {
    setRooms(prev => {
      const updated = prev.map(r => (r.id === roomId ? { ...r, ...updatedFields } : r));
      return updated;
    });
  };

  const toggleLockRoom = (roomId) => {
    setRooms(prev => prev.map(r => (r.id === roomId ? { ...r, isLocked: !r.isLocked } : r)));
  };

  const saveBoarder = (boarderData) => {
    const { id, roomId, bedIndex, name, phone, monthlyRent, advancePaid, rentPaid, joiningDate, notes } = boarderData;
    
    const parsedRent = Number(monthlyRent) || 0;
    const parsedAdvance = Number(advancePaid) || 0;
    const parsedRentPaid = Number(rentPaid) || 0;

    if ((parsedRentPaid > 0 || parsedAdvance > 0)) {
      triggerConfetti();
    }

    setBoarders(prev => {
      const existingIndex = prev.findIndex(b => b.id === id || (b.roomId === roomId && b.bedIndex === Number(bedIndex)));
      const newBoarderObj = {
        id: id || `boarder-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        roomId,
        bedIndex: Number(bedIndex),
        name: name.trim(),
        phone: phone ? phone.trim() : '',
        monthlyRent: parsedRent,
        advancePaid: parsedAdvance,
        rentPaid: parsedRentPaid,
        joiningDate: joiningDate || new Date().toISOString().split('T')[0],
        notes: notes || ''
      };

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newBoarderObj;
        return updated;
      } else {
        return [...prev, newBoarderObj];
      }
    });
  };

  const vacateBed = (roomId, bedIndex) => {
    setBoarders(prev => prev.filter(b => !(b.roomId === roomId && b.bedIndex === Number(bedIndex))));
  };

  const clearAllData = () => {
    setBoarders([]);
    setRooms(INITIAL_ROOMS);
    localStorage.removeItem('mess_boarders_v2');
    localStorage.removeItem('mess_boarders_v1');
    localStorage.removeItem('mess_rooms_v1');
    saveCloudData([], INITIAL_ROOMS);
  };

  const importJSONData = (jsonData) => {
    try {
      if (Array.isArray(jsonData)) {
        setBoarders(jsonData);
        saveCloudData(jsonData, rooms);
        return true;
      } else if (jsonData && typeof jsonData === 'object') {
        let b = boarders;
        let r = rooms;
        if (Array.isArray(jsonData.boarders)) {
          setBoarders(jsonData.boarders);
          b = jsonData.boarders;
        }
        if (Array.isArray(jsonData.rooms)) {
          setRooms(jsonData.rooms);
          r = jsonData.rooms;
        }
        saveCloudData(b, r);
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const totalBedsCapacity = rooms.reduce((acc, r) => acc + r.capacity, 0); // 22
  const maxMonthlyRevenue = rooms.reduce((acc, r) => acc + (r.capacity * r.ratePerBed), 0); // 20,400

  const occupiedBedsCount = boarders.length;
  const vacantBedsCount = Math.max(0, totalBedsCapacity - occupiedBedsCount);

  const totalAdvanceCollected = boarders.reduce((sum, b) => sum + (Number(b.advancePaid) || 0), 0);
  const totalRentPaid = boarders.reduce((sum, b) => sum + (Number(b.rentPaid) || 0), 0);

  // Consider unpaid only if advancePaid === 0 AND rentPaid === 0
  const unpaidBoarders = boarders.filter(b => {
    const advance = Number(b.advancePaid) || 0;
    const paid = Number(b.rentPaid) || 0;
    return advance === 0 && paid === 0;
  });

  const totalDueAmount = boarders.reduce((sum, b) => {
    const advance = Number(b.advancePaid) || 0;
    const paid = Number(b.rentPaid) || 0;
    if (advance > 0 || paid > 0) return sum; // If advance or rent paid, treat as paid
    return sum + (Number(b.monthlyRent) || 0);
  }, 0);

  const sortedRooms = [...rooms].sort((a, b) => 
    (a.number || '').localeCompare(b.number || '', undefined, { numeric: true, sensitivity: 'base' })
  );

  const roomsWithStats = sortedRooms.map(room => {
    const roomBoarders = boarders.filter(b => b.roomId === room.id);
    const occupied = roomBoarders.length;
    const vacant = room.capacity - occupied;
    const roomAdvance = roomBoarders.reduce((sum, b) => sum + (Number(b.advancePaid) || 0), 0);
    const roomUnpaidCount = roomBoarders.filter(b => Number(b.advancePaid) === 0 && Number(b.rentPaid) === 0).length;

    return {
      ...room,
      boarders: roomBoarders,
      occupied,
      vacant,
      roomAdvance,
      roomDue: 0,
      roomUnpaidCount,
      isFull: occupied === room.capacity
    };
  });

  return (
    <MessContext.Provider value={{
      rooms: roomsWithStats,
      boarders,
      activeRoomId,
      setActiveRoomId,
      editingBoarder,
      setEditingBoarder,
      searchQuery,
      setSearchQuery,
      filterStatus,
      setFilterStatus,
      lastSavedTime,
      cloudStatus,
      syncWithCloud,
      saveBoarder,
      updateRoom,
      toggleLockRoom,
      vacateBed,
      clearAllData,
      importJSONData,
      metrics: {
        totalBedsCapacity,
        maxMonthlyRevenue,
        occupiedBedsCount,
        vacantBedsCount,
        totalAdvanceCollected,
        totalRentPaid,
        totalDueAmount,
        unpaidCount: unpaidBoarders.length,
        unpaidBoarders
      }
    }}>
      {children}
    </MessContext.Provider>
  );
};

export const useMess = () => {
  const context = useContext(MessContext);
  if (!context) {
    throw new Error('useMess must be used within a MessProvider');
  }
  return context;
};
