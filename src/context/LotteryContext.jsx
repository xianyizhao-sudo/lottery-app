import React, { createContext, useContext, useState, useEffect } from 'react';

const LotteryContext = createContext();

export const useLottery = () => {
  const context = useContext(LotteryContext);
  if (!context) {
    throw new Error('useLottery must be used within a LotteryProvider');
  }
  return context;
};

const STORAGE_KEYS = {
  PRIZES: 'lottery_prizes',
  PARTICIPANTS: 'lottery_participants',
};

export const LotteryProvider = ({ children }) => {
  // 奖项数据结构: { id: string, name: string, count: number, isActive: boolean }
  const [prizes, setPrizes] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PRIZES);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Failed to load prizes from storage", e);
      return [];
    }
  });
  
  // 人员数据结构: { pin: string, name: string, prizeId: string | null }
  const [participants, setParticipants] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PARTICIPANTS);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Failed to load participants from storage", e);
      return [];
    }
  });

  // 持久化数据
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRIZES, JSON.stringify(prizes));
  }, [prizes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PARTICIPANTS, JSON.stringify(participants));
  }, [participants]);

  // --- 奖项管理 ---

  const addPrize = (prize) => {
    const newPrize = { ...prize, id: Date.now().toString(), isActive: false };
    setPrizes([...prizes, newPrize]);
  };

  const updatePrize = (id, updates) => {
    setPrizes(prevPrizes => {
      let newPrizes = prevPrizes.map(p => p.id === id ? { ...p, ...updates } : p);
      
      // 如果开启了某个奖项，需关闭其他所有奖项
      if (updates.isActive) {
        newPrizes = newPrizes.map(p => ({
          ...p,
          isActive: p.id === id
        }));
      }
      return newPrizes;
    });
  };

  const deletePrize = (id) => {
    setPrizes(prizes.filter(p => p.id !== id));
    // 同时清除该奖项下的中奖信息
    setParticipants(prev => prev.map(p => p.prizeId === id ? { ...p, prizeId: null } : p));
  };

  const togglePrizeActive = (id) => {
    setPrizes(prevPrizes => prevPrizes.map(p => ({
      ...p,
      isActive: p.id === id ? !p.isActive : false // 如果是当前点击的，则切换；其他的强制关闭
    })));
  };

  // --- 人员管理 ---

  const addParticipant = (participant) => {
    // 简单查重
    if (participants.some(p => p.pin === participant.pin)) {
      alert(`用户 ${participant.name} (${participant.pin}) 已存在`);
      return;
    }
    setParticipants([...participants, { ...participant, prizeId: null }]);
  };

  const importParticipants = (newParticipants) => {
    // 过滤掉已存在的 PIN
    const existingPins = new Set(participants.map(p => p.pin));
    const validNew = newParticipants.filter(p => !existingPins.has(p.pin));
    
    if (validNew.length < newParticipants.length) {
      alert(`已过滤 ${newParticipants.length - validNew.length} 个重复人员`);
    }
    
    setParticipants([...participants, ...validNew.map(p => ({ ...p, prizeId: null }))]);
  };

  const clearParticipants = () => {
    if (confirm('确定要清空所有人员吗？')) {
      setParticipants([]);
    }
  };

  const deleteParticipant = (pin) => {
    setParticipants(participants.filter(p => p.pin !== pin));
  };

  // --- 抽奖逻辑 ---

  const setWinner = (pin, prizeId) => {
    setParticipants(prev => prev.map(p => 
      p.pin === pin ? { ...p, prizeId } : p
    ));
  };

  const resetLottery = () => {
    if (confirm('确定要重置所有中奖结果吗？')) {
      setParticipants(prev => prev.map(p => ({ ...p, prizeId: null })));
    }
  };

  const value = {
    prizes,
    participants,
    addPrize,
    updatePrize,
    deletePrize,
    togglePrizeActive,
    addParticipant,
    importParticipants,
    clearParticipants,
    deleteParticipant,
    setWinner,
    resetLottery,
  };

  return (
    <LotteryContext.Provider value={value}>
      {children}
    </LotteryContext.Provider>
  );
};