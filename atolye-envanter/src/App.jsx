import { useState, useEffect } from "react";

const INITIAL_ITEMS = [
  {
    id: 1,
    name: "M3x10 Paslanmaz Vida",
    type: "Vida",
    spec: "M3",
    quantity: 40,
    inUseQuantity: 0,
    projectName: "",
    location: "Kutu A1",
  },
  {
    id: 2,
    name: "ESP32 Geliştirme Kartı",
    type: "Elektronik",
    spec: "Mikrodenetleyici",
    quantity: 3,
    inUseQuantity: 1,
    projectName: "Akıllı Sera Kontrolü",
    location: "Çekmece B2",
  },
  {
    id: 3,
    name: "M2x6 Civata",
    type: "Vida",
    spec: "M2",
    quantity: 25,
    inUseQuantity: 0,
    projectName: "",
    location: "Kutu A1",
  },
];

export default function App() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("atolye_envanter_v1");
    return saved ? JSON.parse(saved) : INITIAL_ITEMS;
  });

  // Yeni parça ekleme formu state'leri
  const [name, setName] = useState("");
  const [type, setType] = useState("Elektronik");
  const [spec, setSpec] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [location, setLocation] = useState("");
  const [isInitiallyInUse, setIsInitiallyInUse] = useState(false);
  const [initialProject, setInitialProject] = useState("");

  // Filtre ve arama
  const [filterType, setFilterType] = useState("Tümü");
  const [search, setSearch] = useState("");

  // Gelecek proje karşılama yüzdesi hesaplayıcı
  const [plannedInput, setPlannedInput] = useState(
    "ESP32 Geliştirme Kartı, M3x10 Paslanmaz Vida, MPU6050 Sensör, M4 Somun"
  );

  useEffect(() => {
    localStorage.setItem("atolye_envanter_v1", JSON.stringify(items));
  }, [items]);

  // Yeni parça veya vida ekle
  const handleAddItem = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const totalQty = Math.max(1, Number(quantity));
    const newItem = {
      id: Date.now(),
      name: name.trim(),
      type,
      spec: spec.trim() || (type === "Vida" ? "M3" : "Genel"),
      quantity: totalQty,
      inUseQuantity: isInitiallyInUse ? totalQty : 0,
      projectName: isInitiallyInUse ? initialProject.trim() || "Aktif Proje" : "",
      location: location.trim() || "Belirtilmedi",
    };

    setItems([newItem, ...items]);
    setName("");
    setSpec("");
    setQuantity(1);
    setLocation("");
    setIsInitiallyInUse(false);
    setInitialProject("");
  };

  // Müsait listeden projeye aktar
  const handleAssignToProject = (id) => {
    const target = items.find((item) => item.id === id);
    if (!target) return;

    const available = target.quantity - target.inUseQuantity;
    if (available <= 0) return;

    const projName = window.prompt(
      `"${target.name}" hangi projede kullanılacak?`,
      target.projectName || "Yeni Proje"
    );
    if (!projName) return;

    const countStr = window.prompt(
      `Kaç adet kullanacaksın? (Müsait: ${available})`,
      String(available)
    );
    const useCount = Math.min(available, Math.max(1, Number(countStr) || 1));

    setItems(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              inUseQuantity: item.inUseQuantity + useCount,
              projectName: projName.trim(),
            }
          : item
      )
    );
  };

  // "İşim Bitti" butonu: kullanımdaki parçaları müsait listeye geri döndür
  const handleFinishWork = (id) => {
    setItems(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              inUseQuantity: 0,
              projectName: "",
            }
          : item
      )
    );
  };

  // Stok artır / azalt
  const handleAdjustTotal = (id, delta) => {
    setItems(
      items.map((item) => {
        if (item.id !== id) return item;
        const nextTotal = Math.max(item.inUseQuantity, item.quantity + delta);
        return { ...item, quantity: nextTotal };
      })
    );
  };

  // Silme
  const handleDelete = (id) => {
    setItems(items.filter((item) => item.id !== id));
  };

  // Filtrelenmiş öğeler
  const filteredItems = items.filter((item) => {
    const matchesType = filterType === "Tümü" || item.type === filterType;
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.spec.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  const availableItems = filteredItems.filter(
    (item) => item.quantity - item.inUseQuantity > 0
  );
  const inUseItems = filteredItems.filter((item) => item.inUseQuantity > 0);

  // Gelecek proje parça karşılama yüzdesi hesabı
  const plannedList = plannedInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const matchedParts = plannedList.filter((needed) =>
    items.some(
      (owned) =>
        owned.quantity - owned.inUseQuantity > 0 &&
        owned.name.toLowerCase().includes(needed.toLowerCase())
    )
  );

  const missingParts = plannedList.filter(
    (needed) => !matchedParts.includes(needed)
  );

  const coveragePercent =
    plannedList.length > 0
      ? Math.round((matchedParts.length / plannedList.length) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Başlık ve Özet */}
        <header className="bg-white rounded-2xl shadow-sm p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Atölye Parça & Vida Envanteri
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Elektronik parçalarını ve vida boyutlarını takip et, projeye al ve işin bitince geri döndür.
            </p>
          </div>
          <div className="flex gap-3 text-sm">
            <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl">
              <span className="text-emerald-700 font-semibold">
                Müsait Çeşit: {availableItems.length}
              </span>
            </div>
            <div className="bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl">
              <span className="text-amber-700 font-semibold">
                Projede Kullanılan: {inUseItems.length}
              </span>
            </div>
          </div>
        </header>

        {/* Yeni Parça / Vida Ekleme Formu */}
        <section className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">Yeni Parça veya Vida Ekle</h2>
          <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <input
              type="text"
              placeholder="Parça / Vida Adı (ör. M3x12 Vida, Arduino)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="md:col-span-2 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
            >
              <option value="Elektronik">Elektronik</option>
              <option value="Vida">Vida</option>
            </select>

            <input
              type="text"
              placeholder={type === "Vida" ? "Boyut (M2, M3, M4...)" : "Kategori (Sensör, Kart...)"}
              value={spec}
              onChange={(e) => setSpec(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />

            <input
              type="number"
              min="1"
              placeholder="Adet"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />

            <input
              type="text"
              placeholder="Konum (Kutu A1)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />

            <div className="md:col-span-6 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isInitiallyInUse}
                    onChange={(e) => setIsInitiallyInUse(e.target.checked)}
                    className="rounded"
                  />
                  <span>Şu an bir projede kullanılıyor</span>
                </label>

                {isInitiallyInUse && (
                  <input
                    type="text"
                    placeholder="Proje adı (ör. Drone Gövdesi)"
                    value={initialProject}
                    onChange={(e) => setInitialProject(e.target.value)}
                    className="border border-amber-300 bg-amber-50 rounded-xl px-3 py-1.5 text-sm"
                  />
                )}
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-xl transition cursor-pointer"
              >
                + Envantere Ekle
              </button>
            </div>
          </form>
        </section>

        {/* Arama ve Kategori Filtresi */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex gap-2">
            {["Tümü", "Elektronik", "Vida"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterType(tab)}
                className={`px-4 py-1.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  filterType === tab
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="İsim, boyut (M3) veya kutu ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-72 bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-sm"
          />
        </div>

        {/* İki Ayrı Liste: Kullanıma Müsait ve Kullanımda */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1. Liste: Kullanıma Müsait Parçalar */}
          <section className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-emerald-700">
                Kullanıma Müsait Parçalar ({availableItems.length})
              </h2>
            </div>

            {availableItems.length === 0 ? (
              <p className="text-sm text-slate-400">Müsait parça bulunamadı.</p>
            ) : (
              <div className="space-y-3">
                {availableItems.map((item) => {
                  const availableCount = item.quantity - item.inUseQuantity;
                  return (
                    <div
                      key={item.id}
                      className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              item.type === "Vida"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {item.type} • {item.spec}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Müsait: <strong>{availableCount}</strong> / Toplam: {item.quantity} • Konum:{" "}
                          {item.location}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleAdjustTotal(item.id, -1)}
                          className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                          title="Stok Azalt"
                        >
                          -1
                        </button>
                        <button
                          onClick={() => handleAdjustTotal(item.id, 1)}
                          className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                          title="Stok Artır"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => handleAssignToProject(item.id)}
                          className="px-3 py-1.5 text-xs font-medium bg-amber-500 hover:bg-amber-600 text-white rounded-lg cursor-pointer"
                        >
                          Projeye Al
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="px-2 py-1 text-xs text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                          title="Sil"
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Liste: Kullanımda Olan Parçalar */}
          <section className="bg-white rounded-2xl shadow-sm p-6 border-t-4 border-amber-400">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-amber-700">
                Projede Kullanılan Parçalar ({inUseItems.length})
              </h2>
            </div>

            {inUseItems.length === 0 ? (
              <p className="text-sm text-slate-400">
                Şu an aktif bir projede kullanılan parça yok.
              </p>
            ) : (
              <div className="space-y-3">
                {inUseItems.map((item) => (
                  <div
                    key={item.id}
                    className="border border-amber-200 bg-amber-50/50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-900">{item.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 font-medium">
                          Proje: {item.projectName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        Kullanımda: <strong>{item.inUseQuantity} adet</strong> ({item.type} •{" "}
                        {item.spec})
                      </p>
                    </div>

                    <button
                      onClick={() => handleFinishWork(item.id)}
                      className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition cursor-pointer shrink-0"
                    >
                      İşim Bitti
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Gelecek Geliştirme: Yeni Proje Parça Karşılama Yüzdesi */}
        <section className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Yeni Proje Parça Karşılama Hesaplayıcı (Önizleme)
          </h2>
          <p className="text-xs text-slate-500 mt-1 mb-3">
            Yapmayı planladığın projenin parça/vida listesini virgülle ayırarak yaz; elindeki müsait stokla yüzde kaçını karşıladığını gör.
          </p>

          <input
            type="text"
            value={plannedInput}
            onChange={(e) => setPlannedInput(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mb-4"
            placeholder="Örn: ESP32, M3x10 Paslanmaz Vida, Lipo Batarya..."
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <p className="text-sm font-medium text-slate-700">
                Mevcut Parça Karşılama Oranı:{" "}
                <span className="text-xl font-bold text-blue-600">%{coveragePercent}</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Elinde olanlar: {matchedParts.length > 0 ? matchedParts.join(", ") : "Yok"}
              </p>
              {missingParts.length > 0 && (
                <p className="text-xs text-rose-600 mt-0.5">
                  Eksik / Alınacaklar: {missingParts.join(", ")}
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}