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
          const bulle = new maplibregl.Popup()
          bulle.setText(recruteur.workplace.name)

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