import React, { useState, useRef } from 'react';
import { useLottery } from '../context/LotteryContext';
import { Trash2, UserPlus, Upload, Download, RefreshCw, X } from 'lucide-react';
import * as XLSX from 'xlsx';

const ParticipantSettings = () => {
  const { 
    participants, 
    prizes, 
    addParticipant, 
    importParticipants, 
    deleteParticipant, 
    clearParticipants,
    resetLottery
  } = useLottery();

  const [isAdding, setIsAdding] = useState(false);
  const [newPerson, setNewPerson] = useState({ pin: '', name: '' });
  const fileInputRef = useRef(null);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newPerson.pin.trim() || !newPerson.name.trim()) return;
    addParticipant(newPerson);
    setNewPerson({ pin: '', name: '' });
    setIsAdding(false);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
      
      // 假设第一行是表头，从第二行开始读取
      // 格式：PIN, 姓名
      const newParticipants = [];
      data.slice(1).forEach(row => {
        if (row[0] && row[1]) {
          newParticipants.push({
            pin: String(row[0]).trim(),
            name: String(row[1]).trim()
          });
        }
      });

      if (newParticipants.length > 0) {
        importParticipants(newParticipants);
        alert(`成功解析 ${newParticipants.length} 条数据`);
      } else {
        alert('未解析到有效数据，请确保 Excel 包含 PIN 和 姓名 两列');
      }
      e.target.value = ''; // 重置 file input
    };
    reader.readAsBinaryString(file);
  };

  const exportWinners = () => {
    const winners = participants.filter(p => p.prizeId).map(p => {
      const prize = prizes.find(prize => prize.id === p.prizeId);
      return {
        PIN: p.pin,
        姓名: p.name,
        奖项: prize ? prize.name : '未知奖项'
      };
    });

    if (winners.length === 0) {
      alert('暂无中奖人员');
      return;
    }

    const ws = XLSX.utils.json_to_sheet(winners);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "中奖名单");
    XLSX.writeFile(wb, "中奖名单.xlsx");
  };

  const getPrizeName = (prizeId) => {
    if (!prizeId) return '-';
    const prize = prizes.find(p => p.id === prizeId);
    return prize ? prize.name : '未知';
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-xl font-bold text-gray-800">
          参与人员 <span className="text-sm font-normal text-gray-500">({participants.length} 人)</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            <UserPlus size={16} /> 手动添加
          </button>
          
          <button
            onClick={() => fileInputRef.current.click()}
            className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
          >
            <Upload size={16} /> 导入Excel
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept=".xlsx, .xls" 
          />

          <button
            onClick={exportWinners}
            className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm"
          >
            <Download size={16} /> 导出中奖名单
          </button>
          
          <button
            onClick={resetLottery}
            className="flex items-center gap-2 px-3 py-1.5 bg-yellow-500 text-white rounded hover:bg-yellow-600 text-sm"
          >
            <RefreshCw size={16} /> 重置中奖状态
          </button>

          <button
            onClick={clearParticipants}
            className="flex items-center gap-2 px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
          >
            <Trash2 size={16} /> 清空所有人员
          </button>
        </div>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="mb-6 p-4 bg-gray-50 rounded border border-gray-200 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">PIN (唯一标识)</label>
            <input
              type="text"
              value={newPerson.pin}
              onChange={(e) => setNewPerson({ ...newPerson, pin: e.target.value })}
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="工号/手机号"
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
            <input
              type="text"
              value={newPerson.name}
              onChange={(e) => setNewPerson({ ...newPerson, name: e.target.value })}
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="姓名"
            />
          </div>
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">添加</button>
          <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">取消</button>
        </form>
      )}

      <div className="overflow-x-auto max-h-[500px] overflow-y-auto border rounded">
        <table className="w-full text-left relative">
          <thead className="bg-gray-50 sticky top-0 z-10">
            <tr className="border-b shadow-sm">
              <th className="p-3">PIN</th>
              <th className="p-3">姓名</th>
              <th className="p-3">中奖状态</th>
              <th className="p-3 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {participants.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-gray-400">暂无人员数据，请添加或导入</td>
              </tr>
            ) : (
              participants.map((p) => (
                <tr key={p.pin} className={`border-b hover:bg-gray-50 ${p.prizeId ? 'bg-yellow-50' : ''}`}>
                  <td className="p-3 font-mono text-sm">{p.pin}</td>
                  <td className="p-3 font-medium">{p.name}</td>
                  <td className="p-3">
                    {p.prizeId ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        🏆 {getPrizeName(p.prizeId)}
                      </span>
                    ) : (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </td>
                  <td className="p-3 text-right">
                    <button 
                      onClick={() => { if(confirm(`确认删除 ${p.name}?`)) deleteParticipant(p.pin) }}
                      className="text-red-400 hover:text-red-600 p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-2 text-xs text-gray-500">
        提示：导入 Excel 时，请确保第一行为表头，包含两列数据，第一列为 PIN，第二列为 姓名。
      </div>
    </div>
  );
};

export default ParticipantSettings;