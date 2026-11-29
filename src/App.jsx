import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'

maplibregl.setWorkerUrl(workerUrl)

function App() {
  const maDiv = useRef(null)

  useEffect(() => {
    const carte = new maplibregl.Map({
      container: maDiv.current,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
      center: [4.8055, 43.9493],
      zoom: 12,
    })

    let actif = true

    fetch('/api/lba/search?latitude=43.9493&longitude=4.8055&radius=10&romes=M1801')
      .then((reponse) => reponse.json())
      .then((donnees) => {
        if (!actif) return

        donnees.recruiters.forEach((recruteur) => {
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

          const bulle = new maplibregl.Popup()
          bulle.setDOMContent(contenu)

          new maplibregl.Marker()
            .setLngLat(recruteur.workplace.location.geopoint.coordinates)
            .setPopup(bulle)
            .addTo(carte)
        })
      })

    return () => {
      actif = false
      carte.remove()
    }
  }, [])

  return (
    <div>
      <h1>Radar Alternance</h1>
      <div ref={maDiv} style={{ height: '500px' }}></div>
    </div>
  )
}

export default App