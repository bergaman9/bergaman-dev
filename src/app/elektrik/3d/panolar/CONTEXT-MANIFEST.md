# Context Manifest — 3B Elektrik Panoları Rehberi

Bu modül, `src/app/elektrik/3d/panolar/` altında çalışan pano tipleri eğitim simülasyonudur. Trafo modülünün mimari desenini takip eder; paylaşılan 3B altyapı dosyalarını değiştirmez ve `../` yolundan kullanır.

## 1. Export isimleri (korunmalı)

- `PanolarClient` — `./Client.js`: Next.js istemci arayüzü; aktif ders, 3B sahne, ders paneli ve hesap kartlarını birleştirir.
- `MODELS` — `./models.js`: `{ anaDP, kompanzasyon, mkk, otomasyon, sayac, ats }` anahtarlarını ilgili 3B model bileşenlerine eşler.
- `PARTS`, `LESSONS`, `VIEWS`, `fmt`, `power`, `single`, `line`, `sizes`, `LINES` — `./data.js`: pano dersleri, açıklamalar, kamera konumları, formatlayıcılar ve temel hesaplar.
- `usePanelStore` — `./store.js`: Zustand simülasyon durumu ve kullanıcı eylemleri.
- `MAT`, `M`, `Part`, `Flux`, `Winding`, `RingWinding`, `coreGeometry`, `coilGeometry`, `bushingGeometry`, `lathe`, `disposeObject` — `./parts.js`: modüle özgü pano parçası yardımcıları. `disposeObject` paylaşılan `../geo` fonksiyonunun yeniden dışa aktarımıdır.
- Paylaşılan exportlar aynen korunur: `Stage` (varsayılan export), `useCameraTo`, `AnchorTracker` (`../Stage`); `Shell` (`../Shell`); `Icon` (`../Dock`); `Rich`, `Tex`, `plain` (`../Tex`); `HudButton`, `InfoCard`, `Panel`, `Row`, `SelectField`, `SliderField`, `Toast`, `Hint`, `glass` (`../ui`); `QUALITY`, `useSettings` (`../settings`); `cn` (`../cn`); `sfx` (`../audio`); `gBox`, `gCyl`, `merge`, `disposeObject`, `gTris`, `rng` (`../geo`); `Box`, `Cyl`, `Cable`, `Tag`, `Hot`, `Label`, `Ground`, `Prop`, `Round`, `Tree`, `Hedge` (`../parts`); `TEX`, `pbr` (`../textures`); `Block`, `Lamp`, `Street`, `StreetProps`, `PoleLine`, `Fence`, `GateFence`, `makeGround`, `obs`, `Car` (`../world`).

## 2. Malzeme / dispose kuralları

- `MAT` renk ve fiziksel malzeme değerleri trafo paketindeki paletle aynıdır: `steel`, `galv`, `dark`, `copper`, `enamel`, `paper`, `wood`, `tank`, `porcelain`, `resin`, `brass`.
- Yeni Three.js geometrileri `useMemo` ile oluşturulur; component unmount olduğunda `useEffect(() => () => geometry.dispose(), [geometry])` ile serbest bırakılır.
- Ağaç biçimindeki özel nesnelerin temizliğinde paylaşılan `disposeObject(root)` kullanılır; ortak `../geo.js` yeniden yazılmaz.
- Varsayılan yüzey `meshStandardMaterial` yaklaşımıdır. X-ray görünümünde `transparent`, düşük `opacity` ve `depthWrite={false}` uygulanır.
- Paylaşılan `Stage`, `Shell`, `geo`, `parts`, `textures`, `ui` ve diğer altyapı dosyalarına değişiklik yapılmaz.

## 3. State / parametre şeması

`usePanelStore` başlangıç durumu:

```js
{
  i: 0, nonce: 0, xray: false, flux: false, labels: true, side: true,
  info: null, hint: null, toast: null,
  V: 400, I: 160, P: 99.7, pf: 0.9, load: 65,
  breaker: true, iso: true, es: false, trip: false, arc: false,
  stages: 6, kvar: 25, motorKw: 30, motorV: 400, rpm: 1470,
  source: 'sebek', ats: 'Şebeke'
}
```

Eylemler: `set(patch)`, `go(i)`, `toggle(k)`, `toggleCb()`, `toggleIso()`, `toggleEs()`, `makeFault()`, `resetSwitch()`, `show(k, anchor)`, `closeInfo()`, `setHint(h)` ve bildirim için `say(msg, bad)`.

## 4. Kamera / etiket desenleri

- `VIEWS`, `LESSONS` kayıtlarından üretilir. Her dersin `cam.pos` ve `cam.tgt` alanları bulunur.
- `useCameraTo(controlsRef, VIEWS, lesson.k, nonce)` ders değişimlerinde kamera geçişini yönetir.
- `Part` bileşeni `at={[x,y,z]}` verilirse `Label` render eder; `labels` kapalıyken etiket gösterilmez.
- `Part` tıklama noktasını `show(k, e.point.toArray())` ile store'a yazar. `AnchorTracker` bu 3B koordinatı `InfoCard` DOM kartına projekte eder.
- `xray` state'i modelin kabin/kapak katmanlarında saydam görünüm için kullanılır.

## 5. Simülasyon akışı

1. `PanolarClient` aktif dersi `LESSONS[s.i]` üzerinden belirler.
2. `Scene`, `MODELS[lesson.k]` bileşenini render eder ve `useCameraTo` ile `VIEWS` kamera konumuna geçer.
3. Sağ panel `CALC[lesson.calc]` üzerinden ana dağıtım, kompanzasyon, motor, PLC, ölçüm veya ATS hesap/içerik kartını gösterir.
4. Kesici, ayırıcı, topraklama ve arıza senaryoları `usePanelStore` üzerinden güncellenir; x-ray, etiket ve panel görünürlüğü de aynı store'a bağlıdır.

## Uygulama notları ve sınırlar

- `Stage.js` kaynak modülde `@react-three/fiber` `Canvas` bileşenini zaten oluşturur ve kendi içindeki efekt/suspense altyapısını yönetir. Bu nedenle `Canvas` içine tekrar `Stage` yerleştirmek yerine `Suspense` ile `Stage` sarmalanmıştır; çift Canvas kullanımı doğru değildir.
- Üç faz güç, motor akımı ve kompanzasyon sonuçları eğitim amaçlı yaklaşık hesaplardır. Koruma koordinasyonu, kısa devre, termik dayanım, harmonik ve mevzuat uygunluğu için gerçek proje verileriyle ayrıca mühendislik hesabı gerekir.
