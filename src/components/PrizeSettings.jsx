import React, { useState } from 'react';
import { useLottery } from '../context/LotteryContext';
import { Trash2, Plus, Edit2, Check, X } from 'lucide-react';

const PrizeSettings = () => {
  const { prizes, addPrize, updatePrize, deletePrize, togglePrizeActive } = useLottery();
  const [isAdding, setIsAdding] = useState(false);
  const [newPrize, setNewPrize] = useState({ name: '', count: 1 });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', count: 1 });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newPrize.name.trim()) return;
    addPrize({ ...newPrize, count: parseInt(newPrize.count) });
    setNewPrize({ name: '', count: 1 });
    setIsAdding(false);
  };

  const startEdit = (prize) => {
    setEditingId(prize.id);
    setEditForm({ name: prize.name, count: prize.count });
  };

  const saveEdit = (id) => {
    if (!editForm.name.trim()) return;
    updatePrize(id, { ...editForm, count: parseInt(editForm.count) });
    setEditingId(null);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">奖项设置</h2>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} /> 添加奖项
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="mb-4 p-4 bg-gray-50 rounded border border-gray-200 flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">奖项名称</label>
            <input
              type="text"
              value={newPrize.name}
              onChange={(e) => setNewPrize({ ...newPrize, name: e.target.value })}
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="例如：一等奖"
            />
          </div>
          <div className="w-32">
            <label className="block text-sm font-medium text-gray-700 mb-1">中奖人数</label>
            <input
              type="number"
              min="1"
              value={newPrize.count}
              onChange={(e) => setNewPrize({ ...newPrize, count: e.target.value })}
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">保存</button>
          <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">取消</button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="p-3">状态</th>
              <th className="p-3">奖项名称</th>
              <th className="p-3">名额</th>
              <th className="p-3 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {prizes.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-gray-400">暂无奖项配置</td>
              </tr>
            ) : (
              prizes.map((prize) => (
                <tr key={prize.id} className={`border-b hover:bg-gray-50 ${prize.isActive ? 'bg-blue-50' : ''}`}>
                  <td className="p-3">
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prize.isActive}
                        onChange={() => togglePrizeActive(prize.id)}
                        className="sr-only peer"
                      />
                      <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      <span className="ms-3 text-sm font-medium text-gray-900">{prize.isActive ? '开启' : '关闭'}</span>
                    </label>
                  </td>
                  
                  {editingId === prize.id ? (
                    <>
                      <td className="p-3">
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          min="1"
                          value={editForm.count}
                          onChange={(e) => setEditForm({ ...editForm, count: e.target.value })}
                          className="w-20 px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button onClick={() => saveEdit(prize.id)} className="text-green-600 hover:bg-green-100 p-1 rounded"><Check size={18} /></button>
                        <button onClick={() => setEditingId(null)} className="text-gray-500 hover:bg-gray-100 p-1 rounded"><X size={18} /></button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-3 font-medium">{prize.name}</td>
                      <td className="p-3">{prize.count}人</td>
                      <td className="p-3 text-right space-x-2">
                        <button onClick={() => startEdit(prize)} className="text-blue-600 hover:bg-blue-100 p-1 rounded" title="编辑">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => { if(confirm('确认删除该奖项？')) deletePrize(prize.id) }} className="text-red-600 hover:bg-red-100 p-1 rounded" title="删除">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-500 mt-4">* 只有状态为“开启”的奖项才会出现在抽奖页面中，且同一时间只能开启一个奖项。</p>
    </div>
  );
};

export default PrizeSettings;