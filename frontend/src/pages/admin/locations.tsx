import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Building2,
  DoorOpen,
  X,
  RefreshCw,
  Inbox,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import {
  createBuilding,
  createRoom,
  deleteBuilding,
  deleteRoom,
  getBuildings,
  getRooms,
  updateBuilding,
  updateRoom,
  type BuildingInput,
  type BuildingItem,
  type RoomInput,
  type RoomItem,
} from '../../services/adminService';

const EMPTY_BUILDING_FORM: BuildingInput = {
  name: '',
  isActive: true,
  description: '',
};

const EMPTY_ROOM_FORM: RoomInput = {
  buildingId: '',
  name: '',
  floor: '',
  isActive: true,
};

export default function AdminLocations() {
  const [activeTab, setActiveTab] = useState<'buildings' | 'rooms'>('buildings');
  const [buildings, setBuildings] = useState<BuildingItem[]>([]);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingItem | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');

  // Building modal state
  const [isBuildingModalOpen, setIsBuildingModalOpen] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState<BuildingItem | null>(null);
  const [buildingForm, setBuildingForm] = useState<BuildingInput>(EMPTY_BUILDING_FORM);

  // Room modal state
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomItem | null>(null);
  const [roomForm, setRoomForm] = useState<RoomInput>(EMPTY_ROOM_FORM);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchLocations = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [buildingsRes, roomsRes] = await Promise.all([
        getBuildings(),
        getRooms(),
      ]);
      const bList = Array.isArray(buildingsRes.data) ? buildingsRes.data : [];
      const rList = Array.isArray(roomsRes.data) ? roomsRes.data : [];
      setBuildings(bList);
      setRooms(rList);
      setSelectedBuilding((prev) =>
        prev ? bList.find((b) => b.id === prev.id) ?? bList[0] ?? null : bList[0] ?? null
      );
    } catch {
      setBuildings([]);
      setRooms([]);
      setSelectedBuilding(null);
      setErrorMessage(
        'ไม่สามารถโหลดข้อมูลอาคารและห้องจากเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้งเมื่อ API พร้อมใช้งาน'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLocations();
  }, [fetchLocations]);

  const openCreateBuilding = () => {
    setEditingBuilding(null);
    setBuildingForm(EMPTY_BUILDING_FORM);
    setIsBuildingModalOpen(true);
  };

  const openEditBuilding = (item: BuildingItem) => {
    setEditingBuilding(item);
    setBuildingForm({
      name: item.name,
      isActive: item.isActive,
      description: item.description || '',
    });
    setIsBuildingModalOpen(true);
  };

  const handleBuildingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buildingForm.name.trim()) return;
    setIsSubmitting(true);
    setErrorMessage('');
    setFeedbackMessage('');
    try {
      if (editingBuilding) {
        await updateBuilding(editingBuilding.id, buildingForm);
        setFeedbackMessage('แก้ไขข้อมูลอาคารเรียบร้อยแล้ว');
      } else {
        await createBuilding(buildingForm);
        setFeedbackMessage('เพิ่มอาคารเรียบร้อยแล้ว');
      }
      setIsBuildingModalOpen(false);
      await fetchLocations();
    } catch {
      setErrorMessage('ไม่สามารถบันทึกข้อมูลอาคารได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBuilding = async (item: BuildingItem) => {
    const confirmed = window.confirm(`ต้องการลบอาคาร "${item.name}" หรือไม่?`);
    if (!confirmed) return;
    setErrorMessage('');
    setFeedbackMessage('');
    try {
      await deleteBuilding(item.id);
      setFeedbackMessage('ลบอาคารเรียบร้อยแล้ว');
      await fetchLocations();
    } catch {
      setErrorMessage('ไม่สามารถลบอาคารได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    }
  };

  const openCreateRoom = () => {
    setEditingRoom(null);
    setRoomForm({
      ...EMPTY_ROOM_FORM,
      buildingId: selectedBuilding?.id || buildings[0]?.id || '',
    });
    setIsRoomModalOpen(true);
  };

  const openEditRoom = (item: RoomItem) => {
    setEditingRoom(item);
    setRoomForm({
      buildingId: item.buildingId,
      name: item.name,
      floor: item.floor || '',
      isActive: item.isActive,
    });
    setIsRoomModalOpen(true);
  };

  const handleRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomForm.name.trim() || !roomForm.buildingId) return;
    setIsSubmitting(true);
    setErrorMessage('');
    setFeedbackMessage('');
    try {
      if (editingRoom) {
        await updateRoom(editingRoom.id, roomForm);
        setFeedbackMessage('แก้ไขข้อมูลห้องเรียบร้อยแล้ว');
      } else {
        await createRoom(roomForm);
        setFeedbackMessage('เพิ่มห้องเรียบร้อยแล้ว');
      }
      setIsRoomModalOpen(false);
      await fetchLocations();
    } catch {
      setErrorMessage('ไม่สามารถบันทึกข้อมูลห้องได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRoom = async (item: RoomItem) => {
    const confirmed = window.confirm(`ต้องการลบห้อง "${item.name}" หรือไม่?`);
    if (!confirmed) return;
    setErrorMessage('');
    setFeedbackMessage('');
    try {
      await deleteRoom(item.id);
      setFeedbackMessage('ลบห้องเรียบร้อยแล้ว');
      await fetchLocations();
    } catch {
      setErrorMessage('ไม่สามารถลบห้องได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
            จัดการอาคารและห้อง
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            เพิ่ม แก้ไข และจัดการสถานะการใช้งานของอาคารและห้องภายในวิทยาลัย
          </p>
        </div>
        <button
          type="button"
          onClick={activeTab === 'buildings' ? openCreateBuilding : openCreateRoom}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold shadow-md shadow-purple-700/20 transition-all cursor-pointer self-start sm:self-center"
        >
          <Plus size={18} strokeWidth={2.5} />
          {activeTab === 'buildings' ? 'เพิ่มอาคาร' : 'เพิ่มห้อง'}
        </button>
      </div>

      {/* Feedback & Error */}
      {feedbackMessage && (
        <div className="cc-card rounded-2xl px-4 py-3 border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 size={18} />
          {feedbackMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="cc-card rounded-2xl px-4 py-3.5 border border-amber-200 bg-amber-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm text-amber-800">{errorMessage}</p>
          <button
            type="button"
            onClick={() => void fetchLocations()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-amber-700 hover:bg-amber-100/60 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw size={14} />
            ลองใหม่
          </button>
        </div>
      )}

      {/* Segmented Tabs matching Showcase Mockup */}
      <div className="inline-flex bg-white border border-purple-100 rounded-2xl p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab('buildings')}
          className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'buildings'
              ? 'bg-[#6D28D9] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#6D28D9]'
          }`}
        >
          <Building2 size={16} />
          อาคาร
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('rooms')}
          className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'rooms'
              ? 'bg-[#6D28D9] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#6D28D9]'
          }`}
        >
          <DoorOpen size={16} />
          ห้อง
        </button>
      </div>

      {/* Main Content Grid */}
      {activeTab === 'buildings' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Buildings Table */}
          <div className="lg:col-span-8 cc-card rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF9FF] text-slate-500 text-xs font-semibold uppercase tracking-wide border-b border-purple-100/70">
                    <th className="py-3.5 px-5 w-16 text-center">ลำดับ</th>
                    <th className="py-3.5 px-4">ชื่ออาคาร</th>
                    <th className="py-3.5 px-4 text-center w-28">จำนวนห้อง</th>
                    <th className="py-3.5 px-4 text-center w-28">สถานะ</th>
                    <th className="py-3.5 px-5 text-center w-28">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50 text-sm">
                  {isLoading ? (
                    [1, 2, 3].map((idx) => (
                      <tr key={idx} className="animate-pulse">
                        <td className="py-4 px-5">
                          <div className="h-4 w-6 mx-auto rounded bg-purple-100/70" />
                        </td>
                        <td className="py-4 px-4">
                          <div className="h-4 w-28 rounded bg-slate-100" />
                        </td>
                        <td className="py-4 px-4">
                          <div className="h-4 w-10 mx-auto rounded bg-slate-100" />
                        </td>
                        <td className="py-4 px-4">
                          <div className="h-6 w-16 mx-auto rounded-full bg-emerald-50" />
                        </td>
                        <td className="py-4 px-5">
                          <div className="h-7 w-16 mx-auto rounded-lg bg-slate-100" />
                        </td>
                      </tr>
                    ))
                  ) : buildings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 px-4 text-center">
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
                          <Inbox size={24} />
                        </div>
                        <p className="font-bold text-[#1E1B4B]">ยังไม่มีข้อมูลอาคาร</p>
                        <p className="text-sm text-slate-500 mt-1">
                          เมื่อเชื่อมต่อ API หรือเพิ่มอาคารใหม่ รายการจะแสดงที่นี่
                        </p>
                      </td>
                    </tr>
                  ) : (
                    buildings.map((item, idx) => {
                      const isSelected = selectedBuilding?.id === item.id;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setSelectedBuilding(item)}
                          className={`transition-colors cursor-pointer ${
                            isSelected ? 'bg-[#F5F3FF]' : 'hover:bg-purple-50/30'
                          }`}
                        >
                          <td className="py-4 px-5 text-center font-medium text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="py-4 px-4 font-semibold text-[#1E1B4B]">
                            {item.name}
                          </td>
                          <td className="py-4 px-4 text-center font-semibold text-[#4C1D95] tabular-nums">
                            {item.roomCount}
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                item.isActive
                                  ? 'bg-emerald-50 text-emerald-600 border-emerald-200/70'
                                  : 'bg-slate-100 text-slate-500 border-slate-200'
                              }`}
                            >
                              {item.isActive ? 'ใช้งาน' : 'ปิดใช้งาน'}
                            </span>
                          </td>
                          <td className="py-4 px-5" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditBuilding(item)}
                                aria-label={`แก้ไข ${item.name}`}
                                className="p-2 rounded-lg text-[#6D28D9] hover:bg-[#EDE9FE] transition-colors cursor-pointer"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteBuilding(item)}
                                aria-label={`ลบ ${item.name}`}
                                className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Selected Building Detail Card */}
          <aside className="lg:col-span-4 cc-card rounded-3xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1E1B4B]">รายละเอียดอาคาร</h2>
            {selectedBuilding ? (
              <>
                {selectedBuilding.imageUrl ? (
                  <img
                    src={selectedBuilding.imageUrl}
                    alt={selectedBuilding.name}
                    className="w-full h-40 object-cover rounded-2xl border border-purple-100"
                  />
                ) : (
                  <div className="w-full h-36 rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex flex-col items-center justify-center gap-2">
                    <Building2 size={36} strokeWidth={1.7} />
                    <span className="text-xs font-medium text-[#4C1D95]">
                      {selectedBuilding.name}
                    </span>
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-bold text-[#1E1B4B]">
                    {selectedBuilding.name}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    จำนวนห้องทั้งหมด{' '}
                    <span className="font-bold text-[#4C1D95] tabular-nums">
                      {selectedBuilding.roomCount}
                    </span>{' '}
                    ห้อง
                  </p>
                  {selectedBuilding.description && (
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                      {selectedBuilding.description}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openEditBuilding(selectedBuilding)}
                    className="py-2.5 px-3 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-[#6D28D9] text-sm font-semibold cursor-pointer"
                  >
                    แก้ไข
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rooms')}
                    className="py-2.5 px-3 rounded-xl bg-[#F3EFFF] hover:bg-[#EDE9FE] text-[#4C1D95] text-sm font-semibold cursor-pointer"
                  >
                    ดูห้องทั้งหมด
                  </button>
                </div>
              </>
            ) : (
              <div className="py-10 text-center text-sm text-slate-400">
                <Building2 size={28} className="mx-auto mb-2 text-purple-200" />
                เลือกอาคารจากตารางเพื่อดูรายละเอียด
              </div>
            )}
          </aside>
        </div>
      ) : (
        /* Rooms Tab */
        <div className="cc-card rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9FF] text-slate-500 text-xs font-semibold uppercase tracking-wide border-b border-purple-100/70">
                  <th className="py-3.5 px-5 w-16 text-center">ลำดับ</th>
                  <th className="py-3.5 px-4">ชื่อห้อง</th>
                  <th className="py-3.5 px-4">อาคาร</th>
                  <th className="py-3.5 px-4 text-center w-24">ชั้น</th>
                  <th className="py-3.5 px-4 text-center w-28">สถานะ</th>
                  <th className="py-3.5 px-5 text-center w-28">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-50 text-sm">
                {isLoading ? (
                  [1, 2, 3].map((idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="py-4 px-5"><div className="h-4 w-6 mx-auto rounded bg-purple-100/70" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-28 rounded bg-slate-100" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-28 rounded bg-slate-100" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-10 mx-auto rounded bg-slate-100" /></td>
                      <td className="py-4 px-4"><div className="h-6 w-16 mx-auto rounded-full bg-emerald-50" /></td>
                      <td className="py-4 px-5"><div className="h-7 w-16 mx-auto rounded-lg bg-slate-100" /></td>
                    </tr>
                  ))
                ) : rooms.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 px-4 text-center">
                      <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
                        <Inbox size={24} />
                      </div>
                      <p className="font-bold text-[#1E1B4B]">ยังไม่มีข้อมูลห้อง</p>
                      <p className="text-sm text-slate-500 mt-1">
                        เมื่อเชื่อมต่อ API หรือเพิ่มห้องใหม่ รายการจะแสดงที่นี่
                      </p>
                    </td>
                  </tr>
                ) : (
                  rooms.map((room, idx) => (
                    <tr key={room.id} className="hover:bg-purple-50/30 transition-colors">
                      <td className="py-4 px-5 text-center font-medium text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-4 px-4 font-semibold text-[#1E1B4B]">
                        {room.name}
                      </td>
                      <td className="py-4 px-4 text-slate-600">
                        {room.buildingName ||
                          buildings.find((b) => b.id === room.buildingId)?.name ||
                          '-'}
                      </td>
                      <td className="py-4 px-4 text-center text-slate-600">
                        {room.floor || '-'}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            room.isActive
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-200/70'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {room.isActive ? 'ใช้งาน' : 'ปิดใช้งาน'}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditRoom(room)}
                            aria-label={`แก้ไข ${room.name}`}
                            className="p-2 rounded-lg text-[#6D28D9] hover:bg-[#EDE9FE] transition-colors cursor-pointer"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteRoom(room)}
                            aria-label={`ลบ ${room.name}`}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Building Modal */}
      {isBuildingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-purple-100 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-purple-50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E1B4B]">
                {editingBuilding ? 'แก้ไขข้อมูลอาคาร' : 'เพิ่มอาคาร'}
              </h2>
              <button
                type="button"
                onClick={() => setIsBuildingModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={(e) => void handleBuildingSubmit(e)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                  ชื่ออาคาร <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={buildingForm.name}
                  onChange={(e) =>
                    setBuildingForm({ ...buildingForm, name: e.target.value })
                  }
                  placeholder="เช่น อาคาร 1"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                  รายละเอียดเพิ่มเติม
                </label>
                <textarea
                  rows={3}
                  value={buildingForm.description || ''}
                  onChange={(e) =>
                    setBuildingForm({ ...buildingForm, description: e.target.value })
                  }
                  placeholder="คำอธิบายอาคาร..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100 resize-none"
                />
              </div>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={buildingForm.isActive}
                  onChange={(e) =>
                    setBuildingForm({ ...buildingForm, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-slate-300 text-[#6D28D9] focus:ring-[#6D28D9]"
                />
                เปิดใช้งานอาคารนี้
              </label>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBuildingModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                >
                  {isSubmitting && <Loader2 size={15} className="animate-spin" />}
                  {editingBuilding ? 'บันทึก' : 'เพิ่มอาคาร'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Room Modal */}
      {isRoomModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-purple-100 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-purple-50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E1B4B]">
                {editingRoom ? 'แก้ไขข้อมูลห้อง' : 'เพิ่มห้อง'}
              </h2>
              <button
                type="button"
                onClick={() => setIsRoomModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={(e) => void handleRoomSubmit(e)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                  อาคาร <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={roomForm.buildingId}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, buildingId: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100"
                >
                  <option value="">เลือกอาคาร</option>
                  {buildings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                    ชื่อ/เลขห้อง <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={roomForm.name}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, name: e.target.value })
                    }
                    placeholder="เช่น ห้อง 312"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                    ชั้น
                  </label>
                  <input
                    type="text"
                    value={roomForm.floor || ''}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, floor: e.target.value })
                    }
                    placeholder="เช่น 3"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={roomForm.isActive}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-slate-300 text-[#6D28D9] focus:ring-[#6D28D9]"
                />
                เปิดใช้งานห้องนี้
              </label>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRoomModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                >
                  {isSubmitting && <Loader2 size={15} className="animate-spin" />}
                  {editingRoom ? 'บันทึก' : 'เพิ่มห้อง'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
