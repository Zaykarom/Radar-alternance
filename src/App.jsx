import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'

maplibregl.setWorkerUrl(workerUrl)

const CATEGORIES = [
  { nom: 'Réseau', romes: 'M1801,M1810' },
  { nom: 'Cyber', romes: 'M1812,M1817,M1819' },
  { nom: 'Dev', romes: 'M1805' },
  { nom: 'Support', romes: 'I1401' },
]

function creerBulle(recruteur) {
  const contenu = document.createElement('div')

  const nom = document.createElement('strong')
  nom.textContent = recruteur.workplace.name
  contenu.appendChild(nom)

  const adresse = document.createElement('p')
  adresse.textContent = recruteur.workplace.location.address
  contenu.appendChild(adresse)

  const lien = document.createElement('a')
  lien.href = recruteur.apply.url
  lien.target = '_blank'
  lien.rel = 'noopener noreferrer'
  lien.textContent = 'Voir la fiche'
  contenu.appendChild(lien)

  const coords = recruteur.workplace.location.geopoint.coordinates
  const lng = coords[0]
        const lat = coords[1]

  const itineraire = document.createElement('a')
  itineraire.href = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
  itineraire.target = '_blank'
  itineraire.rel = 'noopener noreferrer'
  itineraire.textContent = 'Y aller'
  itineraire.style.marginLeft = '12px'
  contenu.appendChild(itineraire)

  return contenu
}

// Renvoie le niveau de zoom adapté au rayon (en km) : plus le rayon est grand,
// plus on dézoome pour tout voir.  5 -> 12,  10 -> 11,  20 -> 10,  50 -> 9
function zoomPourRayon(rayon) {
  const zoom = { 5: 12, 10: 11, 20: 10, 50: 9 }
  return zoom[rayon]
}

function App() {
  const maDiv = useRef(null)
  const carteRef = useRef(null)

  const [categorie, setCategorie] = useState(CATEGORIES[0])
  const [position, setPosition] = useState(null)
  const [ville, setVille] = useState('')
  const [rayon, setRayon] = useState(10)

  function chercherVille() {
    fetch(`https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(ville)}&fields=centre&boost=population&limit=1`)
      .then((reponse) => reponse.json())
      .then((communes) => {
        if (communes.length === 0) return

        const coords = communes[0].centre.coordinates
        const lng = coords[0]
        const lat = coords[1]

        setPosition({ lat: lat, lng: lng })
      })
  }

  useEffect(() => {
    carteRef.current = new maplibregl.Map({
      container: maDiv.current,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
      center: [2.5, 46.6],
      zoom: 5,
    })

    return () => carteRef.current.remove()
  }, [])

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setPosition((actuelle) => {
        if (actuelle !== null) return actuelle
        return { lat: pos.coords.latitude, lng: pos.coords.longitude }
      })
    })
  }, [])

  useEffect(() => {
    if (position == null) return

    carteRef.current.flyTo({ center: [position.lng, position.lat], zoom: zoomPourRayon(rayon)})

    let actif = true
    const marqueurs = []

    fetch(`/api/lba/search?latitude=${position.lat}&longitude=${position.lng}&radius=${rayon}&romes=${categorie.romes}`)
      .then((reponse) => reponse.json())
      .then((donnees) => {
        if (!actif) return

        donnees.recruiters.forEach((recruteur) => {
          const marqueur = new maplibregl.Marker()
            .setLngLat(recruteur.workplace.location.geopoint.coordinates)
            .setPopup(new maplibregl.Popup().setDOMContent(creerBulle(recruteur)))
            .addTo(carteRef.current)

          marqueurs.push(marqueur)
        })
      })

    return () => {
      actif = false
      marqueurs.forEach((m) => m.remove())
    }
  }, [categorie, position, rayon])

  return (
    <div>
      <h1>Radar Alternance</h1>

      <div>
        {CATEGORIES.map((c) => (
          <button key={c.nom} onClick={() => setCategorie(c)}>{c.nom}</button>
        ))}
      </div>

      <div>
        <input placeholder="Ta ville (ex : Lyon)" value={ville} onChange={(e) => setVille(e.target.value)} />
        <button onClick={chercherVille}>Chercher</button>

        <select value={rayon} onChange={(e) => setRayon(Number(e.target.value))}>
          <option value={5}>5 km</option>
          <option value={10}>10 km</option>
          <option value={20}>20 km</option>
          <option value={50}>50 km</option>
        </select>
      </div>

      <div ref={maDiv} style={{ height: '500px' }}></div>
    </div>
  )
}

export default App
