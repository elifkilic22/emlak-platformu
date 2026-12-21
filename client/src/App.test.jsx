
import { render, screen } from '@testing-library/react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import App from './App'

describe('Emlak Platformu testleri', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [],
      })
    )
  })

  it('uygulama başlığını göstermeli', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Emlak Platformu' })
    ).toBeInTheDocument()
  })

  it('ilan arama kutusunu göstermeli', async () => {
    render(<App />)

    expect(
      await screen.findByPlaceholderText('İlan, şehir veya ilçe ara...')
    ).toBeInTheDocument()
  })

  it('kategori filtresini göstermeli', () => {
    render(<App />)

    expect(
      screen.getByRole('option', { name: 'Bütün Kategoriler' })
    ).toBeInTheDocument()
  })

  it('fiyat sıralama seçeneklerini göstermeli', () => {
    render(<App />)

    expect(
      screen.getByRole('option', { name: 'Fiyat: Düşükten Yükseğe' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('option', { name: 'Fiyat: Yüksekten Düşüğe' })
    ).toBeInTheDocument()
  })

  it('kullanıcı giriş alanlarını göstermeli', () => {
    render(<App />)

    expect(
      screen.getByPlaceholderText('ornek@mail.com')
    ).toBeInTheDocument()

    expect(
      screen.getByPlaceholderText('En az 8 karakter')
    ).toBeInTheDocument()
  })

  it('sayfalama kontrollerini göstermeli', () => {
    render(<App />)

    expect(screen.getByText('Sayfa 1 / 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Önceki' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Sonraki' })).toBeDisabled()
  })

  it('sayfada gösterilen ilan sayısını belirtmeli', () => {
    render(<App />)

    expect(
      screen.getByText('Bu sayfada 0 ilan gösteriliyor.')
    ).toBeInTheDocument()
  })
})
