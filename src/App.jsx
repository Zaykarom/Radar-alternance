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

    return () => carte.remove()                   
  }, [])

  return (
    <div>
      <h1>Radar Alternance</h1>
      <div ref={maDiv} style={{ height: '500px' }}></div>   {/* trou 4 */}
    </div>
  )
}

export default App