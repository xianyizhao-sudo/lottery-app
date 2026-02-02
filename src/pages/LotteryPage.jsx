import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLottery } from '../context/LotteryContext';
import confetti from 'canvas-confetti';
import { Settings } from 'lucide-react';

const LotteryPage = () => {
  const { prizes, participants, setWinner } = useLottery();
  
  // 状态
  const [isRunning, setIsRunning] = useState(false);
  const [currentDisplay, setCurrentDisplay] = useState([]); // 当前屏幕上显示的人员列表
  const [roundWinners, setRoundWinners] = useState([]); // 本轮最终中奖者
  
  const timerRef = useRef(null);
  
  // 获取当前激活的奖项
  const activePrize = prizes.find(p => p.isActive);
  
  // 计算候选人 (未中奖的人)
  const candidates = participants.filter(p => !p.prizeId);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // 烟花效果
  const fireConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#FAD02C', '#ffffff'] // 金色和白色
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#FAD02C', '#ffffff']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  const startLottery = () => {
    if (!activePrize) {
      alert('请先在配置页开启一个奖项！');
      return;
    }
    if (candidates.length === 0) {
      alert('没有可参与抽奖的人员了！');
      return;
    }

    setRoundWinners([]); // 清空上一轮显示
    setIsRunning(true);
    
    // 滚动动画逻辑
    timerRef.current = setInterval(() => {
      // 随机选取 N 个人用于展示 (N = 单次抽取人数)
      const count = Math.min(activePrize.count, candidates.length);
      const randomIdxs = new Set();
      while(randomIdxs.size < count) {
        randomIdxs.add(Math.floor(Math.random() * candidates.length));
      }
      
      const displayItems = Array.from(randomIdxs).map(idx => candidates[idx]);
      setCurrentDisplay(displayItems);
    }, 50); // 50ms 刷新一次
  };

  const stopLottery = () => {
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;
    setIsRunning(false);

    // 真正的抽奖逻辑
    // 从 candidates 中随机抽取 activePrize.count 个人
    // 注意：这里需要深拷贝或重新计算 candidates，虽然 candidates 是派生状态，但在 React 渲染周期内是固定的
    // 为了随机性，我们重新洗牌 candidates
    
    const count = Math.min(activePrize.count, candidates.length);
    const shuffled = [...candidates].sort(() => 0.5 - Math.random());
    const winners = shuffled.slice(0, count);

    setRoundWinners(winners);
    setCurrentDisplay(winners); // 最终定格显示
    
    // 写入中奖结果
    winners.forEach(w => {
      setWinner(w.pin, activePrize.id);
    });

    // 播放烟花
    fireConfetti();
  };

  // 背景样式参考
  // https://q3.itc.cn/images01/20250925/3af9ca344c354159b1040e5df6cfcc59.jpeg
  // 红色背景，有祥云/灯笼元素 (这里用 CSS 模拟简单背景)
  
  return (
    <div className="min-h-screen bg-lottery-red relative overflow-hidden flex flex-col items-center justify-center text-white">
      {/* 装饰背景圆 */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-red-700 rounded-full blur-3xl opacity-50 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-800 rounded-full blur-3xl opacity-50 translate-x-1/3 translate-y-1/3"></div>
      
      {/* 顶部标题 */}
      <div className="absolute top-10 text-center z-10">
        <h1 className="text-5xl font-bold text-lottery-gold tracking-widest drop-shadow-lg mb-2">年会盛典</h1>
        <p className="text-xl opacity-90 tracking-wider">LUCKY DRAW</p>
      </div>

      {/* 当前奖项展示 */}
      {activePrize && (
        <div className="absolute top-32 bg-white/10 backdrop-blur-sm px-6 py-2 rounded-full border border-white/20">
          <span className="text-2xl font-bold text-yellow-200">{activePrize.name}</span>
          <span className="ml-3 text-sm opacity-80">本轮抽取 {activePrize.count} 人</span>
        </div>
      )}

      {/* 抽奖展示区 (核心区域) */}
      <div className="z-10 w-full max-w-4xl px-4">
        <div className="min-h-[300px] flex flex-wrap justify-center items-center content-center gap-6">
          {currentDisplay.length > 0 ? (
            currentDisplay.map((person) => (
              <div 
                key={person.pin} 
                className="bg-white text-lottery-red rounded-lg shadow-2xl p-6 w-48 h-48 flex flex-col items-center justify-center transform transition-all duration-300 hover:scale-105 border-4 border-lottery-gold"
              >
                <div className="text-3xl font-bold mb-2 text-center break-all leading-tight">
                  {person.name}
                </div>
                <div className="text-sm font-mono opacity-60">
                  {person.pin}
                </div>
              </div>
            ))
          ) : (
            <div className="text-white/40 text-2xl font-light">准备开始...</div>
          )}
        </div>
      </div>

      {/* 控制按钮 */}
      <div className="absolute bottom-20 z-20">
        {!isRunning ? (
          <button
            onClick={startLottery}
            className="px-12 py-4 bg-lottery-gold text-red-700 text-2xl font-bold rounded-full shadow-[0_0_20px_rgba(250,208,44,0.6)] hover:scale-105 hover:shadow-[0_0_30px_rgba(250,208,44,0.8)] transition-all active:scale-95"
          >
            开始抽奖
          </button>
        ) : (
          <button
            onClick={stopLottery}
            className="px-12 py-4 bg-white text-red-600 text-2xl font-bold rounded-full shadow-lg hover:bg-gray-100 transition-all active:scale-95"
          >
            停止
          </button>
        )}
      </div>

      {/* 底部信息 */}
      <div className="absolute bottom-4 text-xs text-white/40">
        参与人数: {participants.length} | 剩余未中奖: {candidates.length}
      </div>

      {/* 设置入口 */}
      <Link
        to="/settings"
        className="absolute top-4 right-4 text-white/30 hover:text-white transition-colors"
      >
        <Settings size={24} />
      </Link>
    </div>
  );
};

export default LotteryPage;