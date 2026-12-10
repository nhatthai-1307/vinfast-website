import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, MapPin, X, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';

interface IShowroom {
  _id: string;
  name: string;
  type: 'showroom' | 'charging-station';
  address: string;
  city: string;
  phone: string;
  lat: number;
  lng: number;
  openHours: string;
  services: string[];
  chargingPorts: number;
  isActive: boolean;
}

export default function AdminShowrooms() {
  const [showrooms, setShowrooms] = useState<IShowroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCity, setFilterCity] = useState('');
  const [filterType, setFilterType] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'showroom',
    address: '',
    city: '',
    phone: '',
    lat: '',
    lng: '',
    openHours: '08:00 - 20:00',
    services: '',
    chargingPorts: 0,
    isActive: true,
  });

  const fetchShowrooms = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/showrooms?all=true');
      setShowrooms(data);
    } catch (err: any) {
      toast.error('Lỗi khi tải danh sách showroom');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShowrooms();
  }, []);

  const handleOpenModal = (showroom?: IShowroom) => {
    if (showroom) {
      setEditingId(showroom._id);
      setFormData({
        name: showroom.name,
        type: showroom.type,
        address: showroom.address,
        city: showroom.city,
        phone: showroom.phone,
        lat: showroom.lat.toString(),
        lng: showroom.lng.toString(),
        openHours: showroom.openHours,
        services: showroom.services.join(', '),
        chargingPorts: showroom.chargingPorts || 0,
        isActive: showroom.isActive,
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        type: 'showroom',
        address: '',
        city: '',
        phone: '',
        lat: '',
        lng: '',
        openHours: '08:00 - 20:00',
        services: '',
        chargingPorts: 0,
        isActive: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        lat: parseFloat(formData.lat),
        lng: parseFloat(formData.lng),
        services: formData.services.split(',').map(s => s.trim()).filter(Boolean),
      };

      if (editingId) {
        await api.put(`/showrooms/${editingId}`, payload);
        toast.success('Cập nhật thành công');
      } else {
        await api.post('/showrooms', payload);
        toast.success('Thêm mới thành công');
      }
      setIsModalOpen(false);
      fetchShowrooms();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa địa điểm này?')) return;
    try {
      await api.delete(`/showrooms/${id}`);
      toast.success('Đã xóa thành công');
      fetchShowrooms();
    } catch (err: any) {
      toast.error('Lỗi khi xóa');
    }
  };

  const filtered = showrooms.filter(s => {
    if (filterCity && s.city !== filterCity) return false;
    if (filterType && s.type !== filterType) return false;
    return true;
  });

  const cities = Array.from(new Set(showrooms.map(s => s.city)));

  return (
    <div className="space-y-6 text-gray-900">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm">
          <p className="text-gray-500 text-xs font-bold uppercase mb-2">Tổng Số Cơ Sở</p>
          <p className="text-3xl font-extrabold text-gray-900">{showrooms.length}</p>
        </div>
        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm">
          <p className="text-gray-500 text-xs font-bold uppercase mb-2">Showrooms</p>
          <p className="text-3xl font-extrabold text-blue-600">
            {showrooms.filter(s => s.type === 'showroom').length}
          </p>
        </div>
        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm">
          <p className="text-gray-500 text-xs font-bold uppercase mb-2">Trạm Sạc</p>
          <p className="text-3xl font-extrabold text-emerald-600">
            {showrooms.filter(s => s.type === 'charging-station').length}
          </p>
        </div>
        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm">
          <p className="text-gray-500 text-xs font-bold uppercase mb-2">Đang Hoạt Động</p>
          <p className="text-3xl font-extrabold text-cyan-600">
            {showrooms.filter(s => s.isActive).length}
          </p>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" /> Danh Sách Địa Điểm
          </h3>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterCity}
              onChange={e => setFilterCity(e.target.value)}
              className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
            >
              <option value="">Tất cả tỉnh thành</option>
              {cities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
            >
              <option value="">Tất cả loại</option>
              <option value="showroom">Showroom</option>
              <option value="charging-station">Trạm Sạc</option>
            </select>
            <button
              onClick={() => handleOpenModal()}
              className="btn-electric px-4 py-2 text-xs font-bold flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Thêm Mới
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-400 text-sm">Đang tải...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-[10px] uppercase">
                  <th className="p-4 font-bold">Tên</th>
                  <th className="p-4 font-bold">Loại</th>
                  <th className="p-4 font-bold">Địa chỉ</th>
                  <th className="p-4 font-bold">Cổng Sạc</th>
                  <th className="p-4 font-bold">Trạng thái</th>
                  <th className="p-4 font-bold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="text-gray-900">
                {filtered.map(s => (
                  <tr key={s._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-semibold">{s.name}</td>
                    <td className="p-4">
                      {s.type === 'showroom' 
                        ? <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold">Showroom</span>
                        : <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold">Trạm sạc</span>}
                    </td>
                    <td className="p-4 text-gray-500 max-w-[240px] truncate">{s.address}, {s.city}</td>
                    <td className="p-4 font-semibold">{s.type === 'charging-station' ? s.chargingPorts : '-'}</td>
                    <td className="p-4">
                      {s.isActive ? (
                        <span className="text-emerald-600 font-bold">Hoạt động</span>
                      ) : (
                        <span className="text-rose-600 font-bold">Tạm dừng</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => handleOpenModal(s)} className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(s._id)} className="p-2 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors ml-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex justify-between items-center z-10">
              <h3 className="text-base font-extrabold text-gray-900">
                {editingId ? 'Cập Nhật Địa Điểm' : 'Thêm Địa Điểm Mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-600 mb-1">Tên địa điểm</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Loại</label>
                  <select
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value as any})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                  >
                    <option value="showroom">Showroom</option>
                    <option value="charging-station">Trạm Sạc</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Tỉnh/Thành phố</label>
                  <input
                    required
                    type="text"
                    value={formData.city}
                    onChange={e => setFormData({...formData, city: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-600 mb-1">Địa chỉ chi tiết</label>
                  <input
                    required
                    type="text"
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Số điện thoại</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Giờ hoạt động</label>
                  <input
                    type="text"
                    value={formData.openHours}
                    onChange={e => setFormData({...formData, openHours: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Vĩ độ (Latitude)</label>
                  <input
                    required
                    type="number"
                    step="any"
                    value={formData.lat}
                    onChange={e => setFormData({...formData, lat: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Kinh độ (Longitude)</label>
                  <input
                    required
                    type="number"
                    step="any"
                    value={formData.lng}
                    onChange={e => setFormData({...formData, lng: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-600 mb-1">Dịch vụ (cách nhau dấu phẩy)</label>
                  <input
                    type="text"
                    value={formData.services}
                    onChange={e => setFormData({...formData, services: e.target.value})}
                    placeholder="VD: 2 cổng 250kW, 8 cổng 60kW"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {formData.type === 'charging-station' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Số cổng sạc</label>
                    <input
                      type="number"
                      value={formData.chargingPorts}
                      onChange={e => setFormData({...formData, chargingPorts: parseInt(e.target.value) || 0})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}
                
                <div className="col-span-2 flex items-center gap-2 mt-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={e => setFormData({...formData, isActive: e.target.checked})}
                    className="w-4 h-4 accent-blue-600 rounded"
                  />
                  <label htmlFor="isActive" className="text-sm font-medium text-gray-800">Đang hoạt động</label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 rounded-lg text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn-electric px-6 py-2 text-xs font-bold"
                >
                  {editingId ? 'Lưu Thay Đổi' : 'Tạo Mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
