
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [listings, setListings] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [listingImages, setListingImages] = useState({});
  const [selectedListing, setSelectedListing] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedImages, setSelectedImages] = useState([]);
  const [fileInputKey, setFileInputKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("favoriteListings")) || [];
      return Array.isArray(saved) ? saved.map(String) : [];
    } catch {
      return [];
    }
  });
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const [token, setToken] = useState(
    () => localStorage.getItem("token") || ""
  );

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState("login");
  const [authMessage, setAuthMessage] = useState("");

  const [authForm, setAuthForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    localStorage.setItem("favoriteListings", JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  const toggleFavorite = (id) => {
    const listingId = String(id);
    setFavoriteIds((previous) =>
      previous.includes(listingId)
        ? previous.filter((item) => item !== listingId)
        : [...previous, listingId]
    );
  };

  const emptyForm = {
    category_id: "1",
    title: "",
    description: "",
    price: "",
    city: "",
    district: "",
    area_sqm: "",
    room_count: "",
  };

  const [form, setForm] = useState(emptyForm);

const fetchListings = async () => {
  try {
    const response = await fetch(
      `http://localhost:5000/api/listings?page=${currentPage}&limit=5`
    );

    if (!response.ok) {
      throw new Error("İlanlar getirilemedi.");
    }

    setIsOffline(false);
    const data = await response.json();
    const listingsData = data.listings || [];

    setTotalPages(data.totalPages || 1);

    const imageResults = await Promise.all(
      listingsData.map(async (listing) => {
        try {
          const imageResponse = await fetch(
            `http://localhost:5000/api/listings/${listing.id}/images`
          );

          if (!imageResponse.ok) return [listing.id, []];

          const images = await imageResponse.json();
          return [listing.id, images];
        } catch {
          return [listing.id, []];
        }
      })
    );

    const imagesObject = Object.fromEntries(imageResults);

    setListings(listingsData);
    setListingImages(imagesObject);
    setError("");

    localStorage.setItem("cachedListings", JSON.stringify(listingsData));
    localStorage.setItem("cachedListingImages", JSON.stringify(imagesObject));
  } catch {
    const savedListings = localStorage.getItem("cachedListings");
    const savedImages = localStorage.getItem("cachedListingImages");

    if (savedListings) {
      try {
        setListings(JSON.parse(savedListings));
        setListingImages(savedImages ? JSON.parse(savedImages) : {});
        setIsOffline(true);
        setError("");
      } catch {
        setListings([]);
        setListingImages({});
        setError("Kayıtlı ilan verileri okunamadı.");
      }
    } else {
      setError("İnternet bağlantısı yok ve kayıtlı ilan bulunamadı.");
    }
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    // İlk açılışta ilanları yükle.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchListings();
  }, [currentPage]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      fetchListings();
    };

    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Kullanıcı giriş ve kayıt alanları
  const handleAuthChange = (e) => {
    setAuthForm({
      ...authForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthMessage("");

    const endpoint =
      authMode === "register" ? "register" : "login";

    try {
      const response = await fetch(
        `http://localhost:5000/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            authMode === "register"
              ? authForm
              : {
                  email: authForm.email,
                  password: authForm.password,
                }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "İşlem başarısız.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setToken(data.token);
      setCurrentUser(data.user);

      setAuthForm({
        full_name: "",
        email: "",
        password: "",
      });

      setAuthMessage("");
      setMessage(data.message);
    } catch (error) {
      setAuthMessage(error.message);
    }
  };

  // Çıkış yap
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setCurrentUser(null);
    setEditingId(null);
    setForm(emptyForm);
    setSelectedImages([]);
    setFileInputKey((key) => key + 1);
    setMessage("Başarıyla çıkış yaptınız.");
  };

  // İlan formu değişiklikleri
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Fotoğraf seçimi
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (files.length > 5) {
      setMessage("Bir seferde en fazla 5 fotoğraf seçebilirsiniz.");
      setSelectedImages([]);
      setFileInputKey((key) => key + 1);
      return;
    }

    setSelectedImages(files);
    setMessage("");
  };

  // İlan ekle veya güncelle
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSubmitting(true);

    const wasEditing = Boolean(editingId);

    const url = editingId
      ? `http://localhost:5000/api/listings/${editingId}`
      : "http://localhost:5000/api/listings";

    const method = editingId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          category_id: Number(form.category_id),
          price: Number(form.price),
          area_sqm: form.area_sqm
            ? Number(form.area_sqm)
            : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "İşlem gerçekleştirilemedi."
        );
      }

      // Seçilen fotoğrafları ilana yükle
      if (selectedImages.length > 0) {
        const imageFormData = new FormData();

        selectedImages.forEach((image) => {
          imageFormData.append("images", image);
        });

        const imageResponse = await fetch(
          `http://localhost:5000/api/listings/${data.id}/images`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: imageFormData,
          }
        );

        const imageData = await imageResponse.json();

        if (!imageResponse.ok) {
          throw new Error(
            imageData.message || "Fotoğraflar yüklenemedi."
          );
        }
      }

      setMessage(
        wasEditing
          ? "İlan başarıyla güncellendi!"
          : "İlan başarıyla eklendi!"
      );

      setForm(emptyForm);
      setEditingId(null);
      setSelectedImages([]);
      setFileInputKey((key) => key + 1);

      await fetchListings();
    } catch (error) {
      setMessage(error.message);
      await fetchListings();
    } finally {
      setSubmitting(false);
    }
  };

  // İlan düzenle
  const handleEdit = (listing) => {
    if (String(listing.user_id) !== String(currentUser?.id)) {
      return;
    }

    setEditingId(listing.id);
    setSelectedImages([]);
    setFileInputKey((key) => key + 1);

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
      room_count: listing.room_count || "",
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Düzenlemeyi iptal et
  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setSelectedImages([]);
    setFileInputKey((key) => key + 1);
    setMessage("");
  };

  // İlan sil
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Bu ilanı silmek istediğinize emin misiniz?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/listings/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "İlan silinemedi.");
      }

      if (editingId === id) {
        handleCancelEdit();
      }

      setMessage("İlan başarıyla silindi!");
      await fetchListings();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Arama ve filtreleme
  const filteredListings = listings.filter((listing) => {
    const search = searchTerm.toLocaleLowerCase("tr-TR");

    const matchesSearch =
      (listing.title || "").toLocaleLowerCase("tr-TR").includes(search) ||
      (listing.city || "").toLocaleLowerCase("tr-TR").includes(search) ||
      (listing.district || "").toLocaleLowerCase("tr-TR").includes(search);

    const matchesCategory =
      selectedCategory === "all" ||
      String(listing.category_id) === selectedCategory;

    const matchesFavorite =
      !showFavoritesOnly || favoriteIds.includes(String(listing.id));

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
      && matchesFavorite
    );
  });

  // Sıralama
  const sortedListings = [...filteredListings].sort((a, b) => {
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
      {isOffline && (
        <div
          className="offline-banner"
          role="status"
          style={{
            backgroundColor: "#fff3cd",
            color: "#664d03",
            padding: "12px 16px",
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          İnternet bağlantısı yok. Kayıtlı ilanlarınızı görüntülüyorsunuz.
        </div>
      )}

      <header className="header">
        <h1>Emlak Platformu</h1>
        <p>Hayalinizdeki evi keşfedin.</p>

        {currentUser && (
          <div className="user-bar">
            <span>
              Hoş geldiniz, {currentUser.full_name}
            </span>

            <button type="button" onClick={handleLogout}>
              Çıkış Yap
            </button>
          </div>
        )}
      </header>

      <main className="container">
        {!currentUser ? (
          <section className="form-section auth-section">
            <h2>
              {authMode === "login"
                ? "Kullanıcı Girişi"
                : "Yeni Hesap Oluştur"}
            </h2>

            <form onSubmit={handleAuthSubmit}>
              {authMode === "register" && (
                <>
                  <label>Ad Soyad</label>
                  <input
                    name="full_name"
                    value={authForm.full_name}
                    onChange={handleAuthChange}
                    placeholder="Adınız ve soyadınız"
                    required
                  />
                </>
              )}

              <label>E-posta</label>
              <input
                type="email"
                name="email"
                value={authForm.email}
                onChange={handleAuthChange}
                placeholder="ornek@mail.com"
                required
              />

              <label>Şifre</label>
              <input
                type="password"
                name="password"
                value={authForm.password}
                onChange={handleAuthChange}
                placeholder="En az 8 karakter"
                minLength={8}
                required
              />

              <button type="submit">
                {authMode === "login" ? "Giriş Yap" : "Kayıt Ol"}
              </button>
            </form>

            {authMessage && (
              <p className="error">{authMessage}</p>
            )}

            <p className="auth-switch">
              {authMode === "login"
                ? "Hesabınız yok mu?"
                : "Zaten hesabınız var mı?"}

              <button
                type="button"
                onClick={() => {
                  setAuthMode(
                    authMode === "login" ? "register" : "login"
                  );
                  setAuthMessage("");
                }}
              >
                {authMode === "login" ? "Kayıt Ol" : "Giriş Yap"}
              </button>
            </p>
          </section>
        ) : (
          <section className="form-section">
            <h2>
              {editingId ? "İlanı Düzenle" : "Yeni İlan Ekle"}
            </h2>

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

              <label>İlan Fotoğrafları (En fazla 5)</label>
              <input
                key={fileInputKey}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
              />

              {selectedImages.length > 0 && (
                <p>
                  {selectedImages.length} fotoğraf seçildi.
                </p>
              )}

              <button type="submit" disabled={submitting}>
                {submitting
                  ? "İşlem yapılıyor..."
                  : editingId
                    ? "Değişiklikleri Kaydet"
                    : "İlanı Yayınla"}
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

            {message && (
              <p className="form-message">{message}</p>
            )}
          </section>
        )}

        <section className="listings-section">
          <h2>Satılık ve Kiralık İlanlar</h2>

          <div className="filter-area">
            <input
              type="text"
              placeholder="İlan, şehir veya ilçe ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="newest">En Yeni İlanlar</option>
              <option value="lowToHigh">
                Fiyat: Düşükten Yükseğe
              </option>
              <option value="highToLow">
                Fiyat: Yüksekten Düşüğe
              </option>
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
          
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setMinPrice("");
                setMaxPrice("");
                setSortOrder("newest");
                setShowFavoritesOnly(false);
                setCurrentPage(1);
              }}
            >
              Filtreleri Temizle
            </button>

            <button
              type="button"
              onClick={() => {
                setShowFavoritesOnly((value) => !value);
                setCurrentPage(1);
              }}
            >
              {showFavoritesOnly ? "T\u00FCm \u0130lanlar" : "Favorilerim"}
              {" (" + favoriteIds.length + ")"}
            </button>
          </div>

          {loading && <p>İlanlar yükleniyor...</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && filteredListings.length === 0 && (
            <p>Aramanızla eşleşen ilan bulunamadı.</p>
          )}

          <p>Bu sayfada {sortedListings.length} ilan gösteriliyor.</p>
<div className="listing-grid">
            {sortedListings.map((listing) => {
              const isOwner =
                currentUser &&
                String(listing.user_id) === String(currentUser.id);

              const images = listingImages[listing.id] || [];

              return (
                <article className="listing-card" key={listing.id}>
                  <div
                    className="listing-image"
                    onClick={() => {
                      setSelectedListing(listing);
                      setActiveImageIndex(0);
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    {images.length > 0 && (
                      <span className="photo-count">
                       <span>📷</span> {images.length} fotoğraf
                      </span>
                    )}
                    {!isOffline && images.length > 0 ? (
                      <img
                        src={`http://localhost:5000${images[0].image_path}`}
                        alt={listing.title}
                        style={{
                          width: "100%",
                          height: "220px",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    ) : (
                      <span>
                        {isOffline
                          ? "Fotoğraf çevrimdışı kullanılamıyor"
                          : "Emlak İlanı"}
                      </span>
                    )}
                  </div>

                  <div className="listing-content">
                    <h3>{listing.title}</h3>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(listing.id)}
                      aria-pressed={favoriteIds.includes(String(listing.id))}
                    >
                      {favoriteIds.includes(String(listing.id))
                        ? "\u2605 Favorilerden \u00C7\u0131kar"
                        : "\u2606 Favorilere Ekle"}
                    </button>

                    <p>
                      {listing.city} / {listing.district}
                    </p>

                    <p>
                      {listing.area_sqm} m² · {listing.room_count}
                    </p>

                    <strong>
                      {Number(listing.price).toLocaleString("tr-TR")} TL
                    </strong>

                    {isOwner && (
                      <>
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
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          <div className="pagination">
  <button
    type="button"
    disabled={currentPage === 1}
    onClick={() => setCurrentPage((page) => page - 1)}
  >
    Önceki
  </button>

  <span>Sayfa {currentPage} / {totalPages}</span>

  <button
    type="button"
    disabled={currentPage >= totalPages}
    onClick={() => setCurrentPage((page) => page + 1)}
  >
    Sonraki
  </button>
</div>
        </section>

        {selectedListing && (
          <div
            className="detail-overlay"
            onClick={() => setSelectedListing(null)}
          >
            <div
              className="detail-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
              >
                Kapat ✕
              </button>

              <h2>{selectedListing.title}</h2>

              {(() => {
                const images = listingImages[selectedListing.id] || [];

                return (
                  <>
                    {!isOffline && images.length > 0 ? (
                      <div className="detail-gallery">
                        <img
                          src={`http://localhost:5000${images[activeImageIndex].image_path}`}
                          alt={selectedListing.title}
                        />

                        <div className="gallery-controls">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveImageIndex((index) =>
                                (index - 1 + images.length) % images.length
                              )
                            }
                          >
                            ❮
                          </button>

                          <span>
                            {activeImageIndex + 1} / {images.length}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setActiveImageIndex((index) =>
                                (index + 1) % images.length
                              )
                            }
                          >
                            ❯
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p>
                        {isOffline
                          ? "Fotoğraflar çevrimdışı kullanılamıyor."
                          : "Bu ilana henüz fotoğraf eklenmemiş."}
                      </p>
                    )}
                    <p><strong>İlan sahibi:</strong> {selectedListing.owner_name || "Belirtilmemiş"}</p>

                    <p>{selectedListing.description}</p>

                    <h3>
                      {Number(selectedListing.price).toLocaleString("tr-TR")} TL
                    </h3>

                    <p>
                      {selectedListing.city} / {selectedListing.district}
                    </p>
                  </>
                );
              })()}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
