
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const emptyForm = {
    category_id: "1",
    title: "",
    description: "",
    price: "",
    city: "",
    district: "",
    area_sqm: "",
    room_count: ""
  };

  const [form, setForm] = useState(emptyForm);

  const fetchListings = () => {
    fetch("http://localhost:5000/api/listings")
      .then((response) => {
        if (!response.ok) {
          throw new Error("İlanlar getirilemedi.");
        }
        return response.json();
      })
      .then((data) => {
        setListings(data);
        setError("");
      })
      .catch(() => {
        setError("İlanlar yüklenirken bir hata oluştu.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const url = editingId
      ? `http://localhost:5000/api/listings/${editingId}`
      : "http://localhost:5000/api/listings";

    const method = editingId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...form,
          category_id: Number(form.category_id),
          price: Number(form.price),
          area_sqm: form.area_sqm
            ? Number(form.area_sqm)
            : null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "İşlem gerçekleştirilemedi.");
      }

      setMessage(
        editingId
          ? "İlan başarıyla güncellendi!"
          : "İlan başarıyla eklendi!"
      );

      setForm(emptyForm);
      setEditingId(null);
      fetchListings();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleEdit = (listing) => {
    setEditingId(listing.id);

    setForm({
      category_id: String(listing.category_id || 1),
      title: listing.title || "",
      description: listing.description || "",
      price: String(listing.price ?? ""),
      city: listing.city || "",
      district: listing.district || "",
      area_sqm: listing.area_sqm
        ? String(listing.area_sqm)
        : "",
      room_count: listing.room_count || ""
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Bu ilanı silmek istediğine emin misin?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/listings/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "İlan silinemedi.");
      }

      if (editingId === id) {
        handleCancelEdit();
      }

      setMessage("İlan başarıyla silindi!");
      fetchListings();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const filteredListings = listings.filter((listing) => {
    const search = searchTerm.toLocaleLowerCase("tr-TR");

    const matchesSearch =
      (listing.title || "").toLocaleLowerCase("tr-TR").includes(search) ||
      (listing.city || "").toLocaleLowerCase("tr-TR").includes(search) ||
      (listing.district || "").toLocaleLowerCase("tr-TR").includes(search);

    const matchesCategory =
      selectedCategory === "all" ||
      String(listing.category_id) === selectedCategory;

    const price = Number(listing.price);

    const matchesMinPrice =
      minPrice === "" || price >= Number(minPrice);

    const matchesMaxPrice =
      maxPrice === "" || price <= Number(maxPrice);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesMinPrice &&
      matchesMaxPrice
    );
  });const sortedListings = [...filteredListings].sort((a, b) => {
  if (sortOrder === "lowToHigh") {
    return Number(a.price) - Number(b.price);
  }

  if (sortOrder === "highToLow") {
    return Number(b.price) - Number(a.price);
  }

  return Number(b.id) - Number(a.id);
});

  return (
    <div className="app">
      <header className="header">
        <h1>Emlak Platformu</h1>
        <p>Hayalinizdeki evi keşfedin.</p>
      </header>

      <main className="container">
        <section className="form-section">
          <h2>{editingId ? "İlanı Düzenle" : "Yeni İlan Ekle"}</h2>

          <form onSubmit={handleSubmit}>
            <label>İlan Başlığı</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Örn: 3+1 Satılık Daire"
              required
            />

            <label>Kategori</label>
            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
            >
              <option value="1">Satılık Konut</option>
              <option value="2">Kiralık Konut</option>
              <option value="3">Satılık Arsa</option>
              <option value="4">İş Yeri</option>
            </select>

            <label>Açıklama</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="İlan açıklaması"
            />

            <label>Fiyat (TL)</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="Örn: 3500000"
              min="0"
              required
            />

            <label>Şehir</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Örn: İstanbul"
            />

            <label>İlçe</label>
            <input
              name="district"
              value={form.district}
              onChange={handleChange}
              placeholder="Örn: Kadıköy"
            />

            <label>Metrekare</label>
            <input
              type="number"
              name="area_sqm"
              value={form.area_sqm}
              onChange={handleChange}
              placeholder="Örn: 120"
              min="0"
            />

            <label>Oda Sayısı</label>
            <input
              name="room_count"
              value={form.room_count}
              onChange={handleChange}
              placeholder="Örn: 3+1"
            />

            <button type="submit">
              {editingId ? "Değişiklikleri Kaydet" : "İlanı Yayınla"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-button"
                onClick={handleCancelEdit}
              >
                Düzenlemeyi İptal Et
              </button>
            )}
          </form>

          {message && <p className="form-message">{message}</p>}
        </section>

        <section className="listings-section">
          <h2>Satılık ve Kiralık İlanlar</h2>

          <div className="filter-area">
            <input
              type="text"
              placeholder="İlan, şehir veya ilçe ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            /><select
  value={sortOrder}
  onChange={(e) => setSortOrder(e.target.value)}
>
  <option value="newest">En Yeni İlanlar</option>
  <option value="lowToHigh">Fiyat: Düşükten Yükseğe</option>
  <option value="highToLow">Fiyat: Yüksekten Düşüğe</option>
</select>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">Bütün Kategoriler</option>
              <option value="1">Satılık Konut</option>
              <option value="2">Kiralık Konut</option>
              <option value="3">Satılık Arsa</option>
              <option value="4">İş Yeri</option>
            </select>

            <input
              type="number"
              placeholder="Minimum fiyat (TL)"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />

            <input
              type="number"
              placeholder="Maksimum fiyat (TL)"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          {loading && <p>İlanlar yükleniyor...</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && filteredListings.length === 0 && (
            <p>Aramanızla eşleşen ilan bulunamadı.</p>
          )}

          <div className="listing-grid">
            {sortedListings.map((listing) => (
              <article className="listing-card" key={listing.id}>
                <div className="listing-image">
                  <span>Emlak İlanı</span>
                </div>

                <div className="listing-content">
                  <h3>{listing.title}</h3>
                  <p>{listing.city} / {listing.district}</p>
                  <p>{listing.area_sqm} m² · {listing.room_count}</p>

                  <strong>
                    {Number(listing.price).toLocaleString("tr-TR")} TL
                  </strong>

                  <button
                    type="button"
                    className="edit-button"
                    onClick={() => handleEdit(listing)}
                  >
                    Düzenle
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDelete(listing.id)}
                  >
                    İlanı Sil
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
