"""Builds index.html from template.html with the word pack encoded.

Line format:   Word ~ English helper | other spelling | ...  /  Word ~ helper | ...
The helper is optional and is shown under Hindi words so everyone understands them.
Each category has an easy list ("pairs") and a harder list ("hard").
"""
import base64, json, pathlib, re, sys


def side(s):
    parts = [p.strip() for p in s.split("|")]
    head = [p.strip() for p in parts[0].split("~")]
    word, gloss = head[0], (head[1] if len(head) > 1 else "")
    alts = [word] + ([gloss] if gloss else []) + parts[1:]
    assert word and all(alts), s
    return [word, gloss, alts]


def P(block):
    out = []
    for line in block.strip().splitlines():
        if not line.strip():
            continue
        halves = line.split(" / ")
        assert len(halves) == 2, line
        out.append([side(halves[0]), side(halves[1])])
    return out


DATA = [
 {"id": "khana", "name": "Khana Peena", "en": "Food and drink", "pairs": P("""
Chai ~ Tea / Coffee
Samosa / Pakora | Pakoda | Bhajiya
Idli / Dosa
Roti | Chapati / Paratha | Parantha
Dal | Daal / Rajma
Biryani / Pulao | Pulav
Lassi / Chaas ~ Buttermilk | Chhaas
Gulab Jamun / Rasgulla | Rosogolla
Jalebi / Ladoo | Laddu
Pani Puri | Golgappa | Gol Gappe | Puchka / Bhel Puri | Bhel
Pav Bhaji / Chole Bhature | Chhole Bhature
Kheer / Halwa
Kulfi / Ice Cream
Pizza / Burger
Maggi / Pasta
Aam ~ Mango / Kela ~ Banana
Seb ~ Apple / Santra ~ Orange
Aloo ~ Potato / Pyaaz ~ Onion | Pyaz
Tamatar ~ Tomato / Mirchi ~ Chilli | Mirch | Chili
Doodh ~ Milk / Dahi ~ Curd
Namak ~ Salt / Cheeni ~ Sugar | Chini | Shakkar
Paneer / Chicken
Biscuit / Chocolate
Juice / Cold Drink | Soft Drink
Achaar ~ Pickle | Achar / Chutney
Papad / Chips
Popcorn / Bhutta ~ Corn | Makka
Chawal ~ Rice / Khichdi
Anda ~ Egg / Bread
"""), "hard": P("""
Naan / Kulcha
Kachori / Mathri
Upma / Poha
Uttapam / Cheela | Chilla
Dhokla / Thepla
Rasmalai / Rabri | Rabdi
Barfi | Burfi / Peda | Pedha
Kaju Katli / Soan Papdi | Son Papdi
Dal Makhani / Dal Tadka | Dal Fry
Butter Chicken / Chicken Tikka
Shahi Paneer / Palak Paneer
Kadhi / Sambar | Sambhar
Momos / Spring Roll
Hakka Noodles | Chowmein | Noodles / Manchurian
Fried Rice / Jeera Rice
Dahi Bhalla | Dahi Vada / Papdi Chaat
Vada Pav / Dabeli
Filter Coffee / Cold Coffee
Masala Chai / Green Tea
Nimbu Pani | Shikanji / Jaljeera
Gobhi ~ Cauliflower | Phool Gobhi / Patta Gobhi ~ Cabbage | Bandh Gobhi
Bhindi ~ Lady Finger | Okra / Baingan ~ Brinjal
Lauki ~ Bottle Gourd | Ghiya / Tori ~ Ridge Gourd | Turai
Karela ~ Bitter Gourd / Kaddu ~ Pumpkin
Palak ~ Spinach / Methi ~ Fenugreek
Dhaniya ~ Coriander / Pudina ~ Mint
Adrak ~ Ginger / Lehsun ~ Garlic
Jeera ~ Cumin / Saunf ~ Fennel
Elaichi ~ Cardamom / Laung ~ Clove
Kaju ~ Cashew / Badam ~ Almond
Kishmish ~ Raisin / Khajoor ~ Dates
Angoor ~ Grapes / Anaar ~ Pomegranate
Tarbooz ~ Watermelon / Kharbooja ~ Muskmelon
Nimbu ~ Lemon / Mosambi ~ Sweet Lime
Papita ~ Papaya / Amrood ~ Guava
Litchi / Jamun
Makhan ~ Butter / Ghee
Shahad ~ Honey / Gud ~ Jaggery
Atta ~ Wheat Flour / Besan ~ Gram Flour
""")},
 {"id": "janwar", "name": "Janwar", "en": "Animals and birds", "pairs": P("""
Kutta ~ Dog / Billi ~ Cat
Gaay ~ Cow | Gai / Bhains ~ Buffalo
Sher ~ Lion / Tiger | Bagh
Haathi ~ Elephant | Hathi / Oont ~ Camel | Unt
Ghoda ~ Horse / Gadha ~ Donkey
Bandar ~ Monkey / Bhalu ~ Bear | Bhaalu
Tota ~ Parrot / Kabootar ~ Pigeon | Kabutar
Mor ~ Peacock / Murga ~ Rooster | Hen | Murgi
Kauwa ~ Crow | Kaua / Chidiya ~ Sparrow | Bird
Machhli ~ Fish | Machli / Mendhak ~ Frog
Saanp ~ Snake | Sanp / Chhipkali ~ Lizard | Chipkali
Chuha ~ Mouse | Rat / Khargosh ~ Rabbit
Bakri ~ Goat / Bhed ~ Sheep
Machhar ~ Mosquito / Makkhi ~ Fly
Titli ~ Butterfly / Madhumakkhi ~ Honey Bee | Bee
Cheenti ~ Ant | Chinti / Cockroach
Magarmach ~ Crocodile / Kachhua ~ Tortoise | Turtle | Kachua
Hiran ~ Deer / Zebra
"""), "hard": P("""
Cheetah / Tendua ~ Leopard
Bhediya ~ Wolf / Lomdi ~ Fox
Gilheri ~ Squirrel / Nevla ~ Mongoose
Ullu ~ Owl / Baaz ~ Eagle | Hawk
Hans ~ Swan / Batakh ~ Duck
Koyal ~ Cuckoo / Maina ~ Myna
Bichhu ~ Scorpion / Makdi ~ Spider
Kekda ~ Crab / Jhinga ~ Prawn
Dolphin / Shark
Whale / Octopus
Giraffe / Kangaroo
Gorilla / Chimpanzee
Rhino / Hippo
Panda / Koala
Penguin / Ostrich | Shuturmurg
Saand ~ Bull / Bail ~ Ox
Jugnu ~ Firefly / Bhanwara ~ Bumblebee
Keechua ~ Earthworm / Ghongha ~ Snail
Ajgar ~ Python / Cobra | Naag
Dinosaur / Dragon
""")},
 {"id": "film", "name": "Filmein aur TV", "en": "Movies and television", "pairs": P("""
Shah Rukh Khan | Shahrukh Khan | SRK | Shahrukh / Salman Khan | Salman
Amitabh Bachchan | Amitabh / Rajinikanth | Rajnikanth
Aamir Khan | Aamir / Akshay Kumar | Akshay
Deepika Padukone | Deepika / Alia Bhatt | Alia
Madhuri Dixit | Madhuri / Aishwarya Rai | Aishwarya
Lata Mangeshkar | Lata / Asha Bhosle | Asha
Sholay / DDLJ | Dilwale Dulhania Le Jayenge
3 Idiots | Three Idiots / Dangal
Baahubali | Bahubali / Pushpa
Gabbar | Gabbar Singh / Mogambo
Hero / Villain
Kareena Kapoor | Kareena / Katrina Kaif | Katrina
Gaana ~ Song | Gana / Dance | Naach
News | Samachar / Advertisement | Ad | Vigyapan
Comedy / Horror
Ramayan | Ramayana / Mahabharat | Mahabharata
KBC | Kaun Banega Crorepati / Bigg Boss | Big Boss
CID / Crime Patrol
Taarak Mehta | Tarak Mehta | TMKOC / Kapil Sharma Show | Kapil Sharma
Tom and Jerry | Tom Jerry / Chhota Bheem | Chota Bheem
Shaktimaan | Shaktiman / Superman
Cartoon / Serial | TV Serial
"""), "hard": P("""
Ranbir Kapoor | Ranbir / Ranveer Singh | Ranveer
Hrithik Roshan | Hrithik / Tiger Shroff
Ajay Devgn | Ajay Devgan / Sunny Deol
Govinda / Anil Kapoor
Dharmendra / Jeetendra | Jitendra
Rajesh Khanna / Dev Anand
Kajol / Rani Mukerji | Rani Mukherjee
Priyanka Chopra | Priyanka / Anushka Sharma | Anushka
Sridevi / Hema Malini
Kishore Kumar | Kishore / Mohammed Rafi | Rafi | Mohd Rafi
Arijit Singh | Arijit / Sonu Nigam | Sonu
Shreya Ghoshal | Shreya / Sunidhi Chauhan | Sunidhi
Kuch Kuch Hota Hai | KKHH / Kabhi Khushi Kabhie Gham | K3G
Lagaan / Chak De India | Chak De
Munna Bhai MBBS | Munna Bhai / Hera Pheri
Golmaal / Dhamaal
RRR / KGF
Gadar / Border
Dabangg | Dabang / Singham
Krrish | Krish / Ra.One | Ra One
Devdas / Padmaavat | Padmavat
Zindagi Na Milegi Dobara | ZNMD / Dil Chahta Hai
Jawan / Pathaan | Pathan
Animal / Kabir Singh
Indian Idol / Sa Re Ga Ma Pa | Saregamapa
Kyunki Saas Bhi Kabhi Bahu Thi | Kyunki / Kahaani Ghar Ghar Kii | Kahani Ghar Ghar Ki
Panchayat / Kota Factory
Doraemon / Shinchan | Shin Chan
Motu Patlu / Chacha Chaudhary
Spider-Man | Spiderman / Batman
Iron Man | Ironman / Captain America
Titanic / Avatar
Filmfare / Oscar
Trailer / Teaser
Interval / Climax
Director / Producer
Netflix / Hotstar
""")},
 {"id": "khel", "name": "Cricket aur Khel", "en": "Sports and games", "pairs": P("""
Sachin Tendulkar | Sachin / Virat Kohli | Virat | Kohli
MS Dhoni | Dhoni | Mahendra Singh Dhoni / Rohit Sharma | Rohit
IPL / World Cup
Sixer ~ Six | Chhakka / Chauka ~ Four
Batsman | Batter / Bowler
Bat / Ball | Gend
Umpire / Captain
Cricket / Football
Hockey / Badminton
Kabaddi / Kho Kho
Ludo / Saanp Seedhi ~ Snakes and Ladders | Snake and Ladder | Saap Seedi
Chess | Shatranj / Carrom | Carrom Board
Taash ~ Playing Cards | Cards | Tash / Antakshari
Patang ~ Kite / Gubbara ~ Balloon
Chhupan Chhupai ~ Hide and Seek / Pakdam Pakdai ~ Chasing Game | Catch
Kushti ~ Wrestling / Boxing
Running | Daud | Race / Swimming | Tairna
Yoga / Gym
Stadium / Maidan ~ Playground | Ground
Medal / Trophy | Cup
Run Out / Catch Out
Jhoola ~ Swing | Jhula / See-saw | Seesaw
Tennis / Volleyball
"""), "hard": P("""
Kapil Dev | Kapil / Sunil Gavaskar | Gavaskar
Rahul Dravid | Dravid / Sourav Ganguly | Ganguly
Yuvraj Singh | Yuvraj / Virender Sehwag | Sehwag
Jasprit Bumrah | Bumrah / Mohammed Shami | Shami
Hardik Pandya | Hardik / Ravindra Jadeja | Jadeja
Chennai Super Kings | CSK / Mumbai Indians | MI
RCB | Royal Challengers Bengaluru | Royal Challengers Bangalore / KKR | Kolkata Knight Riders
Test Match | Test / One Day | ODI | One Day Match
Yorker / Bouncer
LBW / Stumping
Wide Ball | Wide / No Ball
Spinner | Spin Bowler / Fast Bowler | Pacer
Wicketkeeper | Keeper | Wicket Keeper / Fielder
Century | Shatak / Hat-trick | Hattrick
Powerplay / Super Over
Eden Gardens / Wankhede | Wankhede Stadium
Messi / Ronaldo
PV Sindhu | Sindhu / Saina Nehwal | Saina
Neeraj Chopra / Milkha Singh
Sania Mirza / Mary Kom
Olympics / Asian Games
Goal / Penalty
Gilli Danda / Kanche ~ Marbles | Goti
Pitthu ~ Seven Stones | Lagori / Langdi ~ Hopping Game
Lattoo ~ Spinning Top / Yo-yo | Yoyo
Tambola | Housie / Lottery
Rummy / Teen Patti
UNO / Monopoly | Business
Table Tennis / Squash
Snooker / Pool | Billiards
Cycling / Skating
Long Jump / High Jump
Arm Wrestling | Panja / Tug of War | Rassa Kashi
Dumb Charades / Chinese Whisper
Karate / Judo
PUBG | BGMI / Free Fire
Candy Crush / Subway Surfers
""")},
 {"id": "tyohaar", "name": "Tyohaar aur Shaadi", "en": "Festivals and weddings", "pairs": P("""
Diwali | Deepavali / Holi
Dussehra | Dasara | Dashera / Navratri
Eid / Christmas
Raksha Bandhan | Rakhi / Bhai Dooj | Bhaiya Dooj
Ganesh Chaturthi | Ganpati / Janmashtami
Republic Day | 26 January / Independence Day | 15 August
Mehendi | Mehndi / Haldi
Dulha ~ Groom / Dulhan ~ Bride
Shaadi ~ Wedding / Birthday | Janamdin
Baraat | Barat / Sangeet
Garba | Dandiya / Bhangra
Rangoli / Diya | Deepak
Patakha ~ Crackers | Fireworks | Pataka / Phuljhadi ~ Sparkler
Pichkari ~ Water Gun / Gulal ~ Holi Colour | Rang | Colour | Color
Mandir ~ Temple / Gurudwara
Aarti / Bhajan
Prasad / Mithai ~ Sweets
Pandit ji | Pandit / Halwai ~ Sweet Maker
Gift | Tohfa / Lifafa ~ Envelope | Shagun
Cake / Mombatti ~ Candle
Vrat ~ Fast | Upvas / Daawat ~ Feast | Party | Dawat
Band Baja | Band / DJ
"""), "hard": P("""
Karva Chauth | Karwa Chauth / Teej
Lohri / Makar Sankranti | Sankranti
Pongal / Onam
Durga Puja / Chhath Puja | Chhath
Baisakhi | Vaisakhi / Gudi Padwa
Dhanteras / Akshaya Tritiya
Mahashivratri | Shivratri / Ram Navami
Guru Purnima / Teachers' Day | Teachers Day
Good Friday / Easter
Iftar / Sehri
Sagai ~ Engagement / Roka
Phere | Saat Phere / Varmala | Jaimala
Bidaai | Vidaai / Griha Pravesh
Joota Chupai / Doli
Sehra / Pagdi ~ Turban | Safa
Mangalsutra / Sindoor
Bindi / Kajal
Chudi ~ Bangles | Choodi / Kangan ~ Bracelet
Payal ~ Anklet / Bichhiya ~ Toe Ring
Reception / Cocktail Party
Wedding Card | Shaadi ka Card / Wedding Album | Shaadi ki Album
Kathak / Bharatanatyam
Dhol / Nagada
Tabla / Dholak
Sitar / Guitar
Bansuri ~ Flute / Harmonium
Agarbatti ~ Incense Stick / Kapur ~ Camphor | Kapoor
Kalash / Nariyal ~ Coconut
Havan / Puja | Pooja
Katha / Kirtan
Langar / Bhandara
Mela ~ Fair / Circus
Santa Claus / Christmas Tree
New Year / Valentine's Day | Valentines Day
Mother's Day | Mothers Day / Women's Day | Womens Day
Gandhi Jayanti / Children's Day | Childrens Day | Bal Diwas
""")},
 {"id": "jagah", "name": "Jagah", "en": "Places", "pairs": P("""
Mumbai | Bombay / Delhi | Dilli
Kolkata | Calcutta / Chennai | Madras
Goa / Kerala
Taj Mahal / Lal Qila ~ Red Fort | Lal Kila
Shimla / Manali
Jaipur / Udaipur
Kashmir / Ladakh
India | Bharat / America | USA
London / Dubai
Railway Station | Station / Airport
Gaon ~ Village / Sheher ~ City | Shehar
School / College
Hospital / Medical Store | Chemist
Bank / ATM
Court | Kachehri | Adalat / Jail
Pahad ~ Mountain | Pahaad / Samundar ~ Sea | Samudra | Ocean
Nadi ~ River / Talaab ~ Pond | Talab
Park / Zoo | Chidiya Ghar
Bazaar ~ Market | Bazar / Mall
Hotel / Dhaba
Ghar ~ Home | House / Office | Daftar
Kitchen | Rasoi / Bathroom
Chhat ~ Terrace | Roof / Balcony
Kirana Dukaan ~ Grocery Shop | Kirana | Kirana Store / Sabzi Mandi ~ Vegetable Market | Mandi
Petrol Pump / Garage
Jungle ~ Forest / Khet ~ Farm | Field
Ganga / Yamuna | Jamuna
Punjab / Gujarat
"""), "hard": P("""
Bengaluru | Bangalore / Hyderabad
Pune / Ahmedabad
Lucknow / Kanpur
Varanasi | Banaras | Kashi / Haridwar
Kedarnath / Badrinath
Amritsar / Chandigarh
Golden Temple | Swarn Mandir / Vaishno Devi
Tirupati / Shirdi
India Gate / Gateway of India
Qutub Minar | Qutb Minar / Charminar
Hawa Mahal / Mysore Palace
Lotus Temple / Akshardham
Marine Drive / Juhu Beach | Juhu Chowpatty
Chandni Chowk / Connaught Place | CP
Darjeeling / Ooty
Mussoorie / Nainital
Andaman | Andaman Nicobar / Lakshadweep
Rajasthan / Haryana
Bihar / Uttar Pradesh | UP
Tamil Nadu / Karnataka
Nepal / Bhutan
Sri Lanka / Maldives
China / Japan
Australia / New Zealand
Paris / Switzerland
Singapore / Thailand | Bangkok
Canada / England | UK
Himalaya / Mount Everest | Everest
Thar Desert | Thar / Rann of Kutch | Kutch
Narmada / Godavari
Arabian Sea / Bay of Bengal
Metro Station / Bus Stand | Bus Adda | Bus Stop
Highway / Flyover
Chauraha ~ Crossroads | Chowk / Gali ~ Lane
Tapri ~ Tea Stall / Canteen
Restaurant / Cafe
Cinema Hall | Theatre / Auditorium
Library / Museum
Hostel / PG | Paying Guest
Flat | Apartment / Bungalow | Kothi
Godown | Warehouse / Factory
Thana ~ Police Station / Chowki ~ Police Post
Salon / Beauty Parlour | Parlour | Beauty Parlor
Clinic / Nursing Home
Dharamshala / Ashram
Swimming Pool / Water Park
""")},
 {"id": "ghar", "name": "Ghar ka Saamaan", "en": "Things at home", "pairs": P("""
Pankha ~ Fan / Cooler
Fridge / Washing Machine
TV | Television / Radio
Mobile | Mobile Phone | Phone / Laptop | Computer
Pressure Cooker | Cooker / Kadhai ~ Cooking Pan | Kadai
Chappal ~ Slippers / Joota ~ Shoes | Jute
Saree | Sari / Lehenga
Kurta / Shirt
Jeans / Pajama | Pyjama
Auto | Auto Rickshaw / Taxi
Scooter | Scooty / Bike ~ Motorcycle
Train / Aeroplane | Plane | Airplane | Hawai Jahaz
Bus / Truck
Cycle | Bicycle / Rickshaw
Thali ~ Plate / Katori ~ Bowl
Chammach ~ Spoon / Chaku ~ Knife | Chaaku
Glass / Cup
Bottle / Tiffin | Dabba
Jhaadu ~ Broom | Jhadu / Pocha ~ Mop | Poncha
Balti ~ Bucket / Mug
Razai ~ Quilt | Rajai / Kambal ~ Blanket
Takiya ~ Pillow / Chaadar ~ Bedsheet | Chadar
Kursi ~ Chair / Table | Mez
Bed | Palang / Sofa
Almari ~ Cupboard | Almirah / Suitcase
Chabi ~ Key | Chaabi / Taala ~ Lock | Tala
Chhata ~ Umbrella | Chhatri / Raincoat
Kanghi ~ Comb | Kangha / Sheesha ~ Mirror | Aaina
Sabun ~ Soap / Shampoo
Toothbrush | Brush / Toothpaste | Paste
Chashma ~ Glasses | Specs / Ghadi ~ Watch | Clock
Darwaza ~ Door / Khidki ~ Window
Pen / Pencil
Kitaab ~ Book | Kitab / Copy ~ Notebook
Akhbaar ~ Newspaper | Akhbar / Magazine
Bulb / Tubelight | Tube Light
Torch / Maachis ~ Matchbox | Machis
Purse / Bag
Remote / Charger
"""), "hard": P("""
AC / Heater
Geyser / Immersion Rod
Mixer | Mixie | Mixer Grinder / Juicer
Microwave / Induction | Induction Stove
Gas Stove | Gas / Chulha
Belan ~ Rolling Pin / Chimta ~ Tongs
Tawa ~ Griddle / Patila ~ Cooking Pot
Chhalni ~ Sieve / Kaddukas ~ Grater
Matka ~ Clay Pot | Ghada / Surahi ~ Clay Jug
Thermos | Flask / Water Jug | Jug
Dustbin / Dustpan
Doormat / Kaleen ~ Carpet
Parda ~ Curtain / Chatai ~ Floor Mat
Gadda ~ Mattress / Charpai ~ Cot | Khaat
Jhoomar ~ Chandelier / Lamp
Inverter / Generator
Switch / Plug | Socket
Extension Board / Power Bank
Headphones | Earphones / Mic | Microphone
Camera / CCTV
Pen Drive / Memory Card
Printer / Xerox Machine | Photocopy
Landline | Telephone / Intercom
Dupatta / Shawl
Sweater / Jacket
Muffler / Monkey Cap
Lungi / Dhoti
Baniyan ~ Vest / T-shirt | Tshirt
Sherwani / Blazer
Tie / Belt
Sandal / Heels | High Heels
Jutti | Mojari / Kolhapuri Chappal | Kolhapuri
Nail Polish / Lipstick
Perfume | Itr / Deodorant | Deo
Powder | Talcum Powder / Cream
Hair Oil | Tel / Hair Gel
Razor / Trimmer
Towel | Tauliya / Rumaal ~ Handkerchief | Hanky
Car | Gaadi / Jeep
Metro / Local Train | Local
Tempo / Tractor
Bailgadi ~ Bullock Cart / Tonga ~ Horse Cart
Ambulance / Fire Brigade
Helicopter / Drone
Naav ~ Boat / Jahaaz ~ Ship
Helmet / Seat Belt
Lift / Escalator
Hathoda ~ Hammer / Pechkas ~ Screwdriver
Sui ~ Needle / Dhaaga ~ Thread
Kainchi ~ Scissors / Blade
Gond ~ Glue / Cello Tape | Tape
Rubber ~ Eraser / Sharpener
Diary / Calendar
Globe / Naksha ~ Map
Aadhaar Card | Aadhar Card | Aadhaar / PAN Card | PAN
Passport / Visa
Debit Card / Credit Card
Cheque / Cash | Nakad
Gullak ~ Piggy Bank / Tijori ~ Locker
Rupee | Rupaya / Dollar
Sikka ~ Coin / Note | Currency Note
""")},
 {"id": "rishte", "name": "Rishte aur Log", "en": "Family and people", "pairs": P("""
Nani / Dadi
Nana / Dada
Mama / Chacha
Bua / Mausi | Masi
Mummy | Maa | Mom | Mother / Papa | Dad | Father | Pitaji
Bhai ~ Brother / Behen ~ Sister | Behan
Beta ~ Son / Beti ~ Daughter
Saas ~ Mother-in-law / Bahu ~ Daughter-in-law
Pati ~ Husband / Patni ~ Wife
Jija | Jijaji / Saala | Sala
Bhabhi / Didi
Dost ~ Friend / Padosi ~ Neighbour | Neighbor
Mehmaan ~ Guest | Mehman / Rishtedaar ~ Relative | Rishtedar
Doctor / Nurse
Teacher | Master ji / Principal
Police / Chor ~ Thief
Fauji ~ Soldier | Army / Pilot
Kisan ~ Farmer / Mali ~ Gardener
Driver / Conductor
Vakil ~ Lawyer | Wakeel / Judge
Dukaandar ~ Shopkeeper | Dukandar / Customer | Grahak
Watchman | Chowkidar | Guard / Maid | Kaamwali | Bai
Tailor | Darzi / Barber
Raja ~ King / Rani ~ Queen
Boss / Manager
Prime Minister | PM / President | Rashtrapati
Engineer / Mechanic
Chef | Cook / Waiter
Postman | Dakiya / Delivery Boy | Courier
"""), "hard": P("""
Tau / Fufa | Phupha
Mami / Chachi
Devar / Jeth
Devrani / Jethani
Nanad / Saali | Sali
Sasur ~ Father-in-law / Damaad ~ Son-in-law | Jamai
Samdhi / Samdhan
Bhatija ~ Brother's Son / Bhanja ~ Sister's Son
Pota ~ Son's Son / Nati ~ Daughter's Son | Dohta
Judwa ~ Twins / Humshakal ~ Lookalike
Girlfriend / Mangetar ~ Fiancee
Best Friend / Roommate
Classmate / Colleague
Makaan Malik ~ Landlord / Kirayedar ~ Tenant
Dentist / Surgeon
Compounder / Chemist
Ayurvedic Doctor | Vaidya / Homeopathic Doctor | Homeopath
Professor / Tuition Teacher
Inspector / Constable | Havaldar
Collector | DM / Commissioner
Chief Minister | CM / Governor | Rajyapal
MLA / MP
Sarpanch / Patwari
Neta ~ Politician / Abhineta ~ Actor
Sadhu | Baba / Jyotishi ~ Astrologer
CA | Chartered Accountant / Banker
Architect / Thekedar ~ Contractor
Plumber / Electrician
Carpenter | Badhai / Painter
Kabadiwala ~ Scrap Dealer / Sabziwala ~ Vegetable Seller
Doodhwala ~ Milkman / Paperwala ~ Newspaper Boy
Chaiwala / Paanwala
Coolie | Kuli / TT ~ Ticket Checker | TTE | TC
Air Hostess / Receptionist
Anchor / Reporter
Photographer / Cameraman
Singer | Gayak / Shayar ~ Poet | Kavi
Jadugar ~ Magician / Joker ~ Clown
Bodyguard / Jasoos ~ Detective
Daku ~ Dacoit / Gunda ~ Goon
Ameer ~ Rich Person / Kanjoos ~ Miser
Topper / Backbencher
Monitor | Class Monitor / Head Boy
Intern / Fresher
YouTuber / Influencer
Scientist / Astronaut
""")},
 {"id": "mausam", "name": "Mausam aur Kudrat", "en": "Weather and nature", "pairs": P("""
Suraj ~ Sun / Chand ~ Moon | Chaand
Baarish ~ Rain | Barish / Barf ~ Snow | Ice
Garmi ~ Summer | Heat / Sardi ~ Winter | Cold | Thand
Din ~ Day / Raat ~ Night
Subah ~ Morning / Shaam ~ Evening | Sham
Taare ~ Stars | Tara | Star / Badal ~ Clouds | Cloud | Baadal
Hawa ~ Wind | Air / Toofan ~ Storm | Tufan
Phool ~ Flower | Phul / Patta ~ Leaf
Ped ~ Tree / Ghaas ~ Grass | Ghas
Gulab ~ Rose / Kamal ~ Lotus
Aag ~ Fire / Paani ~ Water | Pani
Mitti ~ Soil | Mud / Ret ~ Sand
Sona ~ Gold / Chaandi ~ Silver | Chandi
Indradhanush ~ Rainbow / Bijli ~ Lightning
Laal ~ Red | Lal / Peela ~ Yellow | Pila
Safed ~ White / Kaala ~ Black | Kala
Hara ~ Green / Neela ~ Blue
Sunday | Ravivaar | Itwar / Monday | Somvaar
Aasman ~ Sky | Aasmaan | Asman / Zameen ~ Ground | Land | Zamin
Dhoop ~ Sunshine | Sunlight / Chhaon ~ Shade | Chhaya
"""), "hard": P("""
Kohra ~ Fog / Dhuaan ~ Smoke
Os ~ Dew / Ole ~ Hail
Baadh ~ Flood / Sookha ~ Drought
Earthquake | Bhookamp / Tsunami
Aandhi ~ Dust Storm / Cyclone | Chakravat
Monsoon | Barsaat / Basant ~ Spring
Autumn | Patjhad / Sawan ~ Rainy Month
Purnima ~ Full Moon / Amavasya ~ New Moon
Surya Grahan ~ Solar Eclipse / Chandra Grahan ~ Lunar Eclipse
Sunrise | Sooryoday | Suryoday / Sunset | Sooryast | Suryast
Dopahar ~ Afternoon / Aadhi Raat ~ Midnight
Mangal Grah ~ Mars / Shani Grah ~ Saturn
Dhruv Tara ~ Pole Star / Tootta Tara ~ Shooting Star
Chameli ~ Jasmine / Mogra
Genda ~ Marigold / Surajmukhi ~ Sunflower
Neem / Tulsi
Peepal / Bargad ~ Banyan Tree
Baans ~ Bamboo / Ganna ~ Sugarcane
Cactus / Aloe Vera
Jharna ~ Waterfall / Fawwara ~ Fountain
Kuan ~ Well / Handpump
Naala ~ Drain / Nahar ~ Canal
Jheel ~ Lake / Baandh ~ Dam
Gufa ~ Cave / Surang ~ Tunnel
Pathar ~ Stone / Kankad ~ Pebble
Heera ~ Diamond / Moti ~ Pearl
Loha ~ Iron / Peetal ~ Brass
Koyla ~ Coal / Raakh ~ Ash
Gulabi ~ Pink / Baingani ~ Purple
Narangi ~ Orange Colour / Kesariya ~ Saffron
Bhura ~ Brown / Sleti ~ Grey
Friday | Shukravaar / Saturday | Shanivaar
January / December
Uttar ~ North / Dakshin ~ South
Purab ~ East / Paschim ~ West
Dharti ~ Earth / Universe | Brahmand
Oxygen / Carbon Dioxide | CO2
Pollution | Pradushan / Kachra ~ Garbage
""")},
 {"id": "brand", "name": "Brands aur Apps", "en": "Brands and apps", "pairs": [], "hard": P("""
Zomato / Swiggy
Ola / Uber
Amazon / Flipkart
WhatsApp / Telegram
Instagram | Insta / Facebook | FB
YouTube / Spotify
Google / Wikipedia
Alexa / Siri
Paytm / PhonePe | Phone Pe
UPI | Google Pay | GPay / Net Banking
Jio / Airtel
Tata / Reliance
Maruti | Maruti Suzuki / Hyundai
Royal Enfield | Bullet / Hero Splendor | Splendor
Activa / Pulsar
iPhone | Apple / Samsung
OnePlus / Redmi | Xiaomi | Mi
Nokia / Motorola
LIC / SBI
HDFC / ICICI
Amul / Mother Dairy
Parle-G | Parle G / Good Day
Kurkure / Lays
Dairy Milk | Cadbury / KitKat | Kit Kat
Frooti / Maaza
Thums Up | Thumbs Up / Pepsi
Bisleri / Kinley
Colgate / Pepsodent
Lux / Lifebuoy
Surf Excel / Nirma
Vim / Harpic
Dettol / Savlon
Vicks / Zandu Balm
Crocin / Dolo
Fevicol / Feviquik
Nike / Adidas
Zara / H&M | H and M
DMart | D Mart / Big Bazaar
Blinkit / Zepto
MakeMyTrip | Make My Trip / IRCTC
IndiGo / Air India
Rajdhani Express | Rajdhani / Shatabdi Express | Shatabdi
McDonald's | McDonalds | McD / KFC
Domino's | Dominos / Pizza Hut
Haldiram's | Haldiram / Bikaji
Starbucks / CCD | Cafe Coffee Day
Tanishq / Kalyan Jewellers | Kalyan
Patanjali / Dabur
Bournvita / Horlicks
Boost / Complan
Rooh Afza / Rasna
Shaadi.com | Shaadi dot com / Jeevansathi
LinkedIn / Naukri.com | Naukri
Zoom / Google Meet | Meet
Gmail / Yahoo Mail | Yahoo
""")},
]

from words_extra import EXTRA, NEW_CATS

for c in DATA:
    if c["id"] in EXTRA:
        c["pairs"] += P(EXTRA[c["id"]]["pairs"])
        c["hard"] += P(EXTRA[c["id"]]["hard"])
for c in NEW_CATS:
    DATA.append({"id": c["id"], "name": c["name"], "en": c["en"], "pairs": P(c["pairs"]), "hard": P(c["hard"])})

norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def nearest(g, word):
    d, ok = 99, False
    for t in map(norm, word[2]):
        x = 0 if g == t else lev(g, t)
        tol = 0 if len(t) <= 4 else 1 if len(t) <= 8 else 2
        d = min(d, x)
        ok = ok or x <= tol
    return d, ok


def accepts(guess, target, other):
    """Same rule the page uses to judge Mr. White's typed guess."""
    g = norm(guess)
    d, ok = nearest(g, target)
    return ok and d < nearest(g, other)[0]


problems, seen = [], {}
for c in DATA:
    for level in ("pairs", "hard"):
        for a, b in c[level]:
            for w in (a, b):
                for label in [w[0]] + ([w[1]] if w[1] else []):
                    k = norm(label)
                    if k in seen:
                        problems.append(f"repeated word: {label} ({c['id']}) and {seen[k]}")
                    seen[k] = f"{label} ({c['id']})"
            for x, y in ((a, b), (b, a)):
                for g in x[2]:
                    if accepts(g, y, x):
                        problems.append(f"guess '{g}' would wrongly match '{y[0]}'")
                    if not accepts(g, x, y):
                        problems.append(f"correct guess '{g}' would be rejected for '{x[0]}'")
assert not problems, "\n" + "\n".join(problems)

src, outdir, site_url = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), (sys.argv[3] if len(sys.argv) > 3 else "")
blob = base64.b64encode(json.dumps(DATA, separators=(",", ":")).encode("ascii")).decode()
html = src.read_text()
for mark in ("__DATA__", "<!--HEAD_EXTRA-->", "<!--BODY_EXTRA-->"):
    assert html.count(mark) == 1, mark
html = html.replace("__DATA__", blob)

DESC = "Asli Nakli is a free desi Undercover party game. Pass one phone around and find the imposter, with simple Hindi and English words for the whole family."
head = f"""<meta name="description" content="{DESC}">
<meta name="theme-color" content="#161A4A">
<meta property="og:type" content="website">
<meta property="og:title" content="Asli Nakli: the desi Undercover game">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="{site_url}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Asli Nakli">
<script>window.va = window.va || function () {{ (window.vaq = window.vaq || []).push(arguments); }};</script>
<script defer src="/_vercel/insights/script.js"></script>"""
body = """<script>
if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')){ window.addEventListener('load', ()=>{ navigator.serviceWorker.register('/sw.js').catch(()=>{}); }); }
</script>"""

outdir.mkdir(parents=True, exist_ok=True)
(outdir / "artifact").mkdir(exist_ok=True)
(outdir / "site").mkdir(exist_ok=True)
(outdir / "artifact" / "index.html").write_text(html.replace("<!--HEAD_EXTRA-->\n", "").replace("<!--BODY_EXTRA-->\n", ""))
# Hosted site: the same page split into small files (page, script, word pack in chunks)
tpl = src.read_text()
start, end = tpl.index("<script>\n/* Each word is"), tpl.index("</script>\n<!--BODY_EXTRA-->")
app_js = tpl[start + len("<script>\n"):end].replace("atob('__DATA__')", "atob(window.__W)")
assert "__DATA__" not in app_js and "window.__W" in app_js
CHUNK = 40000
chunks = [blob[i:i + CHUNK] for i in range(0, len(blob), CHUNK)]
tags = "".join(f'<script src="/words-{k + 1}.js"></script>\n' for k in range(len(chunks))) + '<script src="/app.js"></script>\n'
page = tpl[:start] + tags + tpl[end + len("</script>\n"):]
page = page.replace("<!--HEAD_EXTRA-->", head).replace("<!--BODY_EXTRA-->", body)
site = outdir / "site"
for old_file in site.glob("words-*.js"):
    old_file.unlink()
(site / "index.html").write_text(page)
(site / "app.js").write_text(app_js)
for k, ch in enumerate(chunks):
    (site / f"words-{k + 1}.js").write_text(f"window.__W=(window.__W||'')+'{ch}';\n")
easy = sum(len(c["pairs"]) for c in DATA)
hard = sum(len(c["hard"]) for c in DATA)
print(f"categories: {len(DATA)}  easy pairs: {easy}  hard pairs: {hard}  total pairs: {easy + hard}  words: {2 * (easy + hard)}  html bytes: {len(html)}")
