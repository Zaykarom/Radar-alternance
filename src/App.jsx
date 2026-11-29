// TROU 1 : ajoute useState à la liste des choses importées depuis 'react'
import { useEffect, useRef ,useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'

maplibregl.setWorkerUrl(workerUrl)

// Les catégories : un tableau d'objets, chaque objet a un nom et ses codes métier (ROME)
const CATEGORIES = [
  { nom: 'Réseau', romes: 'M1801,M1810' },
  // TROU 2 : sur le même modèle que la ligne du dessus, ajoute 3 catégories :
  // Cyber → M1812,M1817,M1819   |   Dev → M1805   |   Support → I1401
  /* TROU 2 */{nom : 'Cyber' , romes : 'M1812,M1817,M1819'}, {nom : 'Dev' , romes: 'M1805'},{ nom :'Support' ,romes : 'I1401'}
]

// Ton code de la bulle, rangé dans une fonction (déjà écrit, c'est le tien)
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

function App() {
  const maDiv = useRef(null)
  // Une boîte pour garder la carte, pour que le 2e useEffect puisse s'en servir
  const carteRef = useRef(null)

  // TROU 3 : crée un état "categorie" (et sa fonction "setCategorie"),
  // dont la valeur de départ est la 1re case du tableau CATEGORIES
  /* TROU 3 */ 
  const [categorie, setCategorie]= useState(CATEGORIES[0])

  // EFFET 1 : crée la carte, UNE seule fois
  useEffect(() => {
    carteRef.current = new maplibregl.Map({
      container: maDiv.current,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
      center: [4.8055, 43.9493],
      zoom: 12,
    })

    return () => carteRef.current.remove()
  }, [])

  // EFFET 2 : charge les recruteurs, à chaque changement de catégorie
  useEffect(() => {
    let actif = true
    const marqueurs = [] // on garde la liste pour pouvoir les effacer ensuite

    // TROU 4 : même adresse qu'avant, mais à la place de M1801, insère
    // les codes de la catégorie choisie (le champ romes de categorie)
    fetch( `/api/lba/search?latitude=43.9493&longitude=4.8055&radius=10&romes=${categorie.romes}`  )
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

    // Nettoyage : quand la catégorie change, on efface les anciens marqueurs
    return () => {
      actif = false
      marqueurs.forEach((m) => m.remove())
    }
  // TROU 5 : la liste des valeurs qui doivent relancer cet effet quand elles changent
  }, [categorie])

  return (
    <div>
      <h1>Radar Alternance</h1>

      <div>
        {/* TROU 6 : pour chaque catégorie c de CATEGORIES, un bouton :
            - key = le nom de la catégorie
            - au clic : setCategorie(c)
            - texte affiché = le nom de la catégorie */}
        {CATEGORIES.map((c) => (
  <button key={c.nom} onClick={() => setCategorie(c)}>{c.nom}</button>
))} 
      </div>

      <div ref={maDiv} style={{ height: '500px' }}></div>
    </div>
  )
}

export default App
