"""Second batch of word pairs. Same line format as build.py."""

EXTRA = {
 "khana": {"pairs": """
Toast / Sandwich
Nashta ~ Breakfast / Raat ka Khana ~ Dinner
Toffee / Chewing Gum | Chingam
Moongfali ~ Peanuts / Chana ~ Chickpeas
Ketchup | Sauce / Jam
Cornflakes / Oats
Omelette / Boiled Egg
Milkshake / Smoothie
""", "hard": """
Kulhad Chai / Cutting Chai
Salad / Soup
Curd Rice / Lemon Rice
Aloo Paratha / Gobhi Paratha
Paneer Tikka / Malai Kofta
Tandoori Roti / Rumali Roti
Gajar ka Halwa / Moong Dal Halwa
Sandesh / Mishti Doi
Mysore Pak / Motichoor Ladoo
Sev / Bhujia
Khakhra / Fafda
Litti Chokha / Dal Baati
Chikki / Gajak
Falooda / Rose Milk
Thandai / Badam Milk
Ganne ka Ras ~ Sugarcane Juice / Nariyal Pani ~ Coconut Water
Mayonnaise / Schezwan Sauce
Dry Fruits | Mewa / Namkeen
Paan / Mukhwas ~ Mouth Freshener
Medu Vada / Masala Dosa
Pesto Pasta / White Sauce Pasta
Shawarma / Kathi Roll | Frankie
Tandoori Chicken / Chicken Biryani
Fish Curry | Machher Jhol / Prawn Curry
Kebab / Tikka
Brownie / Pastry
Donut | Doughnut / Cupcake
Green Chutney / Imli Chutney | Meethi Chutney
Raita / Boondi
Masala Papad / Fryums
"""},
 "film": {"pairs": """
Mowgli / Tarzan
Mickey Mouse / Donald Duck
Hit / Flop
Acting / Mimicry
Makeup Artist / Spot Boy
Jodi ~ Couple / Dushman ~ Enemy
""", "hard": """
Shahid Kapoor / Varun Dhawan
Vicky Kaushal / Ayushmann Khurrana | Ayushmann
Kartik Aaryan / Sidharth Malhotra
Kangana Ranaut | Kangana / Vidya Balan
Nawazuddin Siddiqui | Nawazuddin / Pankaj Tripathi
Irrfan Khan | Irrfan / Manoj Bajpayee
Allu Arjun / Prabhas
Mahesh Babu / Ram Charan
Karan Johar / Sanjay Leela Bhansali | Bhansali
Rohit Shetty / Rajkumar Hirani
A.R. Rahman | AR Rahman | Rahman / Pritam
Honey Singh | Yo Yo Honey Singh / Badshah
Diljit Dosanjh | Diljit / Guru Randhawa
Stree / Bhool Bhulaiyaa
Drishyam / Andhadhun
Gangs of Wasseypur / Mirzapur
The Family Man | Family Man / Special Ops
Bajrangi Bhaijaan / PK
Om Shanti Om / Main Hoon Na
Kal Ho Naa Ho / Veer-Zaara | Veer Zaara
Jab We Met / Yeh Jawaani Hai Deewani | YJHD
Piku / English Vinglish
Taare Zameen Par / Chhichhore
Uri / Shershaah
Anupamaa | Anupama / Naagin
Shark Tank / MasterChef
Khatron Ke Khiladi / Roadies
Game of Thrones | GOT / Money Heist
Friends / Big Bang Theory
Harry Potter / Lord of the Rings
Jurassic Park / King Kong
Pokemon / Ben 10
Mr. India / Koi Mil Gaya
Sairat / KGF Chapter 2
Remake / Sequel
Blockbuster / Box Office
"""},
 "khel": {"pairs": """
Toss / Innings
Goalkeeper | Goalie / Referee
Whistle | Seeti / Red Card
Jeet ~ Win / Haar ~ Lose
Team / Audience | Darshak
Practice / Match
""", "hard": """
Shubman Gill / KL Rahul
Rishabh Pant / Suryakumar Yadav | SKY
Anil Kumble | Kumble / Harbhajan Singh | Bhajji
Zaheer Khan / Ashish Nehra
Gautam Gambhir | Gambhir / VVS Laxman | Laxman
Brian Lara | Lara / Ricky Ponting | Ponting
AB de Villiers | ABD / Chris Gayle | Gayle
Shane Warne | Warne / Muralitharan | Murali
Rajasthan Royals | RR / Punjab Kings | PBKS
Sunrisers Hyderabad | SRH / Delhi Capitals | DC
Gujarat Titans | GT / Lucknow Super Giants | LSG
Lord's | Lords / MCG | Melbourne Cricket Ground
Ranji Trophy / Duleep Trophy
Orange Cap / Purple Cap
Free Hit / Dead Ball
Googly / Doosra
Cover Drive / Helicopter Shot
Sledging / Appeal
Federer | Roger Federer / Nadal | Rafael Nadal
Usain Bolt | Bolt / Michael Phelps | Phelps
FIFA World Cup | FIFA / Champions League | UCL
Real Madrid / Barcelona | Barca
Manchester United | Man United / Liverpool
Mohun Bagan / East Bengal
Pro Kabaddi | PKL / ISL | Indian Super League
Dhyan Chand / Sunil Chhetri
Viswanathan Anand | Vishy Anand / D Gukesh | Gukesh
Archery | Teerandazi / Shooting | Nishanebazi
Weightlifting / Bodybuilding
Sudoku / Crossword
Rubik's Cube | Rubiks Cube / Jigsaw Puzzle | Jigsaw
Jenga / Scrabble
Stapu ~ Hopscotch | Kith Kith / Rassi Kood ~ Skipping
"""},
}

NEW_CATS = [
 {"id": "school", "name": "School aur Padhai", "en": "School and study", "pairs": """
Maths | Ganit / Science | Vigyan
Hindi / English
Homework / Classwork
Exam | Pariksha / Result
Pass / Fail
Blackboard / Chalk
Bench / Desk
Uniform / School Bag | Basta
Lunch Break | Recess | Tiffin Break / Assembly | Prarthana
Holiday | Chhutti / Picnic
Sawaal ~ Question / Jawaab ~ Answer | Jawab
Kahani ~ Story / Kavita ~ Poem
Drawing / Painting
Ruler | Scale / Compass Box | Geometry Box
Alphabet | ABC / Ginti ~ Counting | Numbers
Nursery / Kindergarten | KG
Sports Day / Annual Day | Annual Function
Report Card / Certificate
""", "hard": """
Physics / Chemistry
History | Itihas / Geography | Bhugol
Algebra / Geometry
Plus | Addition / Minus | Subtraction
Multiply | Multiplication | Guna / Divide | Division | Bhaag
Fraction / Decimal
Essay | Nibandh / Letter | Patra
Noun | Sangya / Verb | Kriya
Board Exam | Boards / Entrance Exam
JEE / NEET
IIT / IIM
CBSE / ICSE
Degree / Diploma
Scholarship / Fees
Syllabus / Time Table
Attendance | Haazri / Roll Number
Project / Assignment
Microscope / Telescope
Viva / Practical
Convocation / Farewell
Dictionary / Encyclopedia
Graduation / PhD
Hostel Mess / College Canteen
Semester / Internship
"""},
 {"id": "sharir", "name": "Sharir aur Sehat", "en": "Body and health", "pairs": """
Aankh ~ Eye / Kaan ~ Ear
Naak ~ Nose / Munh ~ Mouth
Haath ~ Hand / Pair ~ Foot | Leg
Sar ~ Head / Pet ~ Stomach
Baal ~ Hair / Daadhi ~ Beard
Daant ~ Teeth / Jeebh ~ Tongue
Ungli ~ Finger / Angutha ~ Thumb
Dil ~ Heart / Dimaag ~ Brain
Bukhar ~ Fever / Khansi ~ Cough
Dawai ~ Medicine / Injection
Neend ~ Sleep / Sapna ~ Dream
Bhookh ~ Hunger / Pyaas ~ Thirst
Hansi ~ Laughter / Aansu ~ Tears
Lamba ~ Tall / Chhota ~ Short
Zukam ~ Runny Nose / Sar Dard ~ Headache
Morning Walk / Jogging
Nahana ~ Bathing / Muh Dhona ~ Washing Face
""", "hard": """
Ghutna ~ Knee / Kohni ~ Elbow
Kandha ~ Shoulder / Kamar ~ Waist
Gardan ~ Neck / Peeth ~ Back
Bhaunh ~ Eyebrow / Palkein ~ Eyelashes
Hoth ~ Lips / Gaal ~ Cheeks
Nakhoon ~ Nails / Haddi ~ Bone
Khoon ~ Blood / Paseena ~ Sweat
Moonchh ~ Moustache / Choti ~ Braid
Hichki ~ Hiccup / Chheenk ~ Sneeze
Ubaasi ~ Yawn / Kharaate ~ Snoring
Moch ~ Sprain / Fracture
Plaster / Bandage | Patti
X-ray | Xray / Blood Test
Blood Pressure | BP / Diabetes | Sugar
Tablet | Goli / Syrup
Ayurveda / Homeopathy
Maalish ~ Massage / Bhaap ~ Steam
Zumba / Aerobics
Pranayam / Surya Namaskar
Treadmill / Dumbbell
Vitamin / Protein
Contact Lens | Lens / Sunglasses | Goggles
Wheelchair / Walking Stick | Chhadi
Mask / Sanitizer
Vaccine | Teeka / Polio Drops
Dimple / Til ~ Mole
"""},
 {"id": "kaam", "name": "Kaam aur Paisa", "en": "Work and money", "pairs": """
Salary | Tankhwah / Bonus
Naukri ~ Job / Business | Dhandha | Vyapar
Dukaan ~ Shop / Thela ~ Hand Cart
Kharcha ~ Expense / Bachat ~ Savings
Udhaar ~ Loan | Karz / Byaaj ~ Interest
Sasta ~ Cheap / Mehnga ~ Expensive
Discount | Chhoot / Sale
Bill / Receipt | Raseed
Meeting / Interview
Mehnat ~ Hard Work / Kismat ~ Luck
Mazdoor ~ Labourer / Mistri ~ Mason
Kiraya ~ Rent / Bijli ka Bill ~ Electricity Bill
Daam ~ Price / Tol Mol ~ Bargaining | Mol Bhav
Munafa ~ Profit | Nafa / Nuksaan ~ Loss
Wallet | Batua / Jeb ~ Pocket
""", "hard": """
Promotion / Increment
Resignation | Istifa / Retirement
Pension / PF | Provident Fund
Income Tax / GST
EMI / Down Payment
Share Market | Stock Market / Mutual Fund
Sensex / Nifty
FD | Fixed Deposit / RD | Recurring Deposit
Life Insurance | LIC Policy / Health Insurance | Mediclaim
Startup / MNC
CEO / Founder
Client / Vendor
Deadline / Target
Appraisal / Notice Period
Work From Home | WFH / Night Shift
Freelancer / Consultant
Invoice / Quotation
Cash on Delivery | COD / Online Payment
Crorepati / Lakhpati
Bitcoin | Crypto / NFT
Tender / Contract
Wholesale | Thok / Retail | Khudra
Import / Export
Hartal ~ Strike / Lockdown
Audit / Budget
Overtime / Half Day
"""},
 {"id": "safar", "name": "Safar aur Ghoomna", "en": "Travel and outings", "pairs": """
Ticket / Seat
Samaan ~ Luggage / Trolley
Platform / Waiting Room
Engine / Dibba ~ Train Coach
Traffic Signal | Signal | Red Light / Zebra Crossing
Traffic Jam | Jam / Speed Breaker
Horn / Brake
Sadak ~ Road / Pul ~ Bridge
Beach | Samundar Kinara / Hill Station
Photo / Selfie
Guide / Tourist
Petrol / Diesel
Puncture / Stepney ~ Spare Tyre
Number Plate / Driving Licence | Licence | License
Toll Plaza | Toll / Parking
Sawari ~ Passenger / Bhaada ~ Fare
Summer Vacation | Garmi ki Chhutti / Winter Vacation | Sardi ki Chhutti
Nani ka Ghar ~ Grandma's House / Sasural ~ In-laws' House
""", "hard": """
Window Seat / Aisle Seat
Sleeper Class | Sleeper / AC Coach | AC Class
Tatkal / Waiting List
Boarding Pass / Check-in | Checkin
Economy Class / Business Class
Domestic Flight / International Flight
Duty Free / Immigration
Homestay / Resort
Camping / Trekking
Road Trip / Tirth Yatra ~ Pilgrimage
Honeymoon / Family Trip
Safari / Boating
Ropeway | Cable Car / Toy Train
Paragliding / Bungee Jumping
Scuba Diving / Snorkeling | Snorkelling
Backpack | Rucksack / Trolley Bag
Travel Agent / Tour Guide
Jet Lag / Motion Sickness
Sunrise Point / Sunset Point
Kumbh Mela | Kumbh / Rath Yatra
Char Dham / Amarnath Yatra | Amarnath
Expressway / Bypass
FASTag | Fastag / Challan
Google Maps / Compass
"""},
]
