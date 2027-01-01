// Returns the rough place of the visitor, worked out by Vercel from the connection. Nothing is stored here.
const IN = {AN:'Andaman and Nicobar Islands',AP:'Andhra Pradesh',AR:'Arunachal Pradesh',AS:'Assam',BR:'Bihar',CH:'Chandigarh',CT:'Chhattisgarh',CG:'Chhattisgarh',DH:'Dadra and Nagar Haveli and Daman and Diu',DN:'Dadra and Nagar Haveli and Daman and Diu',DD:'Dadra and Nagar Haveli and Daman and Diu',DL:'Delhi',GA:'Goa',GJ:'Gujarat',HR:'Haryana',HP:'Himachal Pradesh',JK:'Jammu and Kashmir',JH:'Jharkhand',KA:'Karnataka',KL:'Kerala',LA:'Ladakh',LD:'Lakshadweep',MP:'Madhya Pradesh',MH:'Maharashtra',MN:'Manipur',ML:'Meghalaya',MZ:'Mizoram',NL:'Nagaland',OR:'Odisha',OD:'Odisha',PY:'Puducherry',PB:'Punjab',RJ:'Rajasthan',SK:'Sikkim',TN:'Tamil Nadu',TG:'Telangana',TS:'Telangana',TR:'Tripura',UP:'Uttar Pradesh',UT:'Uttarakhand',UK:'Uttarakhand',WB:'West Bengal'};
export function GET(request) {
  const h = request.headers;
  const country = h.get('x-vercel-ip-country') || '';
  const code = h.get('x-vercel-ip-country-region') || '';
  let city = '';
  try { city = decodeURIComponent(h.get('x-vercel-ip-city') || ''); } catch (e) {}
  const state = country === 'IN' && IN[code] ? IN[code] : code;
  return new Response(JSON.stringify({ city, state, country }), { headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store' } });
}
