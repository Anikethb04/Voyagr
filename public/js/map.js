// Basic checks and debug info
console.log('mapToken (client):', typeof mapToken !== 'undefined' ? mapToken.substring(0,10) + '...' : mapToken);
console.log('listing (client):', listing);

if (typeof mapboxgl === 'undefined') {
   console.error('mapboxgl is not loaded. Ensure mapbox script is included in the page head.');
} else {
   mapboxgl.accessToken = mapToken;

   // Ensure listing geometry exists before initializing the map
   if (!listing || !listing.geometry || !Array.isArray(listing.geometry.coordinates)) {
      console.error('Map initialization failed: listing.geometry.coordinates is missing or invalid', listing);
   } else {
   const map = new mapboxgl.Map({
      container: 'map', // container ID
      style: 'mapbox://styles/mapbox/streets-v12', // style URL
      zoom: 9, // starting zoom
      center: listing.geometry.coordinates, // starting position [lng, lat]
   });

   map.addControl(new mapboxgl.NavigationControl());
   map.scrollZoom.disable();

   map.on('style.load', () => {
      if (map.setFog) map.setFog({}); // Set the default atmosphere style if available
   });

   const marker = new mapboxgl.Marker({ color: 'red' })
      .setLngLat(listing.geometry.coordinates)
      .setPopup(
         new mapboxgl.Popup({ offset: 25 }).setHTML(
            `<h4>${listing.title}</h4><p>Exact Location will be provided after booking</p>`
         )
      )
      .addTo(map);
   }
}
