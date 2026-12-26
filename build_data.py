from docx import Document
from pathlib import Path
import json,re
base=Path('/mnt/data')
out=Path('/mnt/data/business-english-exam')
# Parse vocabulary source
vp=next(base.glob('Список лексики*.docx'))
terms=[]
for p in Document(vp).paragraphs:
 s=p.text.strip()
 if not s or s.startswith('Список лексики'): continue
 if re.search(r'\s[-–—]\s',s):
  en,ru=re.split(r'\s[-–—]\s',s,maxsplit=1); en=re.sub(r'^\d+\.\s*','',en).strip(); ru=ru.strip()
  if en and ru: terms.append({'en':en,'ru':ru})
# Parse definitions source
fp=next(base.glob('Список определений*.docx'))
defs=[]
for p in Document(fp).paragraphs:
 s=p.text.strip()
 if not s or s.startswith('Список определений'): continue
 if '—' in s or '–' in s:
  # split first separator; normalize initial numbering
  m=re.match(r'^(?:\d+\.\s*)?(.+?)\s+[—–]\s+(.+)$',s)
  if m:
   term,definition=m.groups(); defs.append({'term':term.strip(),'definition':definition.strip()})
# Exam questions exact source wording
questions=[
('Company structure','What do you know about typical company’s hierarchy?','A typical company has several management levels. The Board of Directors is at the top, followed by the CEO or Managing Director, senior, middle and junior managers, and other employees.'),
('Company structure','What are the benefits of having a clear organizational structure within a company?','It shows who is responsible for each task and who reports to whom. It improves communication, coordination and decision-making, and helps avoid duplicated work.'),
('Company structure','What are the potential challenges a company might face if it operates without a clear organisational structure?','Employees may not understand their duties or who they report to. This can cause confusion, duplicated work, poor communication and slow decisions.'),
('Company structure','What are the essential elements of a typical organisational structure? (Name them and give comments on each one)','The four main elements are the chain of command, departmentation, span of control and centralisation. They define authority, group similar jobs, show managers’ responsibilities and explain where decisions are made.'),
('Company structure','What is the key difference between centralized and decentralized decision-making in an organizational structure?','In a centralized structure, important decisions are made by top management. In a decentralized structure, teams or departments can make decisions themselves.'),
('Company structure','Can you identify and describe the different types of company structures?','The main types include functional, divisional, geographical and mechanistic structures. They organize employees by their functions, products, markets, locations or formal rules.'),
('Company structure','What are the key characteristics of a functional organizational structure?','Employees are grouped by their functions, such as marketing, finance, production and HR. Each department specializes in a particular area and is managed by a department head.'),
('Company structure','What are the key characteristics of a mechanistic organizational structure?','It has a strict hierarchy, clear rules, formal procedures and centralized decision-making. Employees have clearly defined duties, but the structure can be less flexible.'),
('Company structure','How does a divisional structure differ from a functional structure in a company?','A functional structure groups people by professional skills, while a divisional structure groups them by products, markets or regions. Each division may have its own departments.'),
('Company structure','What are the key characteristics of a product-based divisional structure?','The company is divided into units according to its products or product lines. Each division focuses on its own product, customers and results.'),
('Company structure','What are the key characteristics of a market-based divisional structure?','The company is divided according to customer groups or market segments. Each division adapts its products and services to the needs of a particular market.'),
('Company structure','What are the key characteristics of a geographical org structure?','The company is organized by regions or countries. Local divisions can respond to regional needs, laws and customer preferences.'),
('Company structure',"What are the main departments commonly found in a typical company's organizational structure?",'Typical departments include Marketing, Finance, IT, Human Resources, Production, Research and Development, and Public Relations. Each department has its own responsibilities.'),
('Company structure','What is R&D Department responsible for?','The Research and Development Department is responsible for innovation and creating or improving products, services and technologies.'),
('Company structure','What are the main responsibilities of Marketing Department?','The Marketing Department studies the market and customers, promotes products, develops advertising strategies and helps increase sales.'),
('Company structure','What are the main responsibilities of PR Department?','The Public Relations Department manages the company’s public image and communication with the media, customers and other stakeholders.'),
('Business trip','Is it necessary to go on business trips in the digital era? Why?','Yes. Online meetings are useful, but business trips help people build trust, meet partners face to face, negotiate and develop business relationships.'),
('Business trip','What may be the reasons for going on a business trip?','People travel to meet clients or partners, attend conferences and trade fairs, negotiate deals, inspect offices or factories, and establish business relations.'),
('Business trip','What are the pros and cons of business travel for employees?','Employees can gain experience, meet new people and develop their careers. However, business travel can be tiring, stressful and take them away from family.'),
('Business trip','What are the pros and cons of business travel for companies?','Companies can build relationships, find new clients and close deals. On the other hand, trips are expensive and employees may lose working time while travelling.'),
('Business trip','What problems may a business traveler face?','A business traveller may face flight delays, lost luggage, language barriers, jet lag, cultural differences and unexpected expenses.'),
('Business trip','What steps should you take to arrange a successful business trip?','First, check the company’s travel policy and set a budget. Then book transport and accommodation, prepare an itinerary, check documents and research the destination.'),
('Business trip','What are the main areas at any airport?','The main areas are departures, arrivals, check-in desks, security checks, departure gates and luggage claim.'),
('Business trip','What are the types of flights that you know?','There are domestic and international flights, direct and connecting flights, and one-way and return flights.'),
('Business trip','What types of hotel rooms do you know? How do they differ?','A single room is for one person. A double room has one large bed, while a twin room has two separate single beds.'),
('Business trip','What are hotel amenities? Provide some examples.','Hotel amenities are extra facilities and services for guests. Examples include free Wi-Fi, breakfast, a gym, a swimming pool and room service.'),
('Business trip','What should you take into account booking a hotel room?','You should consider the price, location, distance to meetings, company policy, available amenities and cancellation conditions.'),
('Business trip','What pieces of advice would you give to a person going on their first business trip?','Plan ahead, check your documents and travel arrangements, follow the company policy and learn about local customs. Keep your itinerary and important contacts with you.'),
('Business trip','Why is it necessary to be familiar with the company’s corporate travel policy?','It explains the rules for booking travel and accommodation, setting expenses and using the company budget. It helps employees avoid extra costs and follow company procedures.'),
('Business trip','What are some tips for managing time effectively while on a business trip?','Prepare a detailed itinerary, allow extra time for transport and meetings, set priorities and keep all bookings and contact details in one place.'),
('Business trip','What preparations are essential for an international business trip?','Check your passport, visa and entry rules, book transport and accommodation, arrange insurance and learn about local currency, customs and business etiquette.'),
('Business trip','What role does cultural awareness play in international business trips?','Cultural awareness helps people communicate respectfully, avoid misunderstandings and build trust with international partners.'),
('Global economy','What does the term “global economy” mean?','The global economy is a system of interconnected national economies. Countries exchange goods, services, capital and labour through international trade and investment.'),
('Global economy','Is it important for a country to be a part of the global economy? Why?','Yes. It gives a country access to larger markets, investment, technology and a wider range of goods. However, it also makes the country more exposed to global risks.'),
('Global economy','What can affect the global economy?','Technology, transport, communication, government policies, political events, natural disasters, exchange rates and trade conflicts can affect the global economy.'),
('Global economy','What are positive sides of international trade?','International trade expands markets, increases competition, creates jobs and gives consumers more choice and often lower prices.'),
('Global economy','What are the negative consequences of international trade?','It can cause job losses in some industries, income inequality and environmental damage. Countries can also become dependent on foreign suppliers.'),
('Global economy','Why do governments use protectionism to limit international trade?','Governments use protectionism to protect domestic industries and jobs, support new businesses, raise revenue and respond to unfair competition.'),
('Global economy','How can protectionism negatively impact international trade?','It can increase prices, reduce competition and limit consumer choice. Other countries may respond with their own trade barriers, causing trade conflicts.'),
('Global economy','How does the theory of comparative advantage explain the benefits of international trade between countries?','It says that countries should specialize in goods they can produce at a lower opportunity cost. They can then trade and both benefit.'),
('Global economy','What is the difference between comparative advantage and absolute advantage in international trade?','Absolute advantage means producing more efficiently using fewer resources. Comparative advantage means producing at a lower opportunity cost.'),
('Global economy','What are some potential drawbacks of specialization in international trade?','Specialization can make a country dependent on a limited number of industries or foreign suppliers. It can also increase vulnerability to economic shocks.'),
('Global economy','What is a tariff? What are the upsides and downsides of tariffs?','A tariff is a tax on imported goods. It can protect local producers and raise government revenue, but it can also increase prices and cause retaliation.'),
('Global economy','What is a trading bloc? What are the advantages and disadvantages of trading bloc?','A trading bloc is a group of countries that reduce trade barriers between members. It can increase trade and cooperation, but may disadvantage countries outside the bloc.'),
('Banking','Are banks a good place to store your money? Why/why not?','Yes, banks are generally a safe and convenient place to keep money. They provide secure accounts and easy payments, although customers should consider fees and deposit protection.'),
('Banking','What are the primary functions of a banking sector?','The banking sector accepts deposits, provides loans, processes payments, supports savings and investment, and helps money move through the economy.'),
('Banking','What are some of the challenges faced by the banking sector?','Banks face cybercrime, fraud, financial crises, changing regulations, competition from fintech companies and the risk that borrowers cannot repay loans.'),
('Banking','How have bank changed over the last 50 years?','Banking has become more digital. ATMs, bank cards, online banking and mobile apps have made transactions faster and more convenient.'),
('Banking','What will banks look like in the future?','Banks will probably offer more digital services, use artificial intelligence and provide personalized financial advice. Security and data protection will remain important.'),
('Banking','What types of banks do you know? Comment on the services they provide.','Commercial banks offer accounts, cards and loans. Investment banks help companies raise capital. Central banks manage monetary policy, while state-owned banks are owned by the government.'),
('Banking',"What is the role of a Central Bank in a country's economy?",'A Central Bank manages monetary policy, influences interest rates, controls the money supply and supervises the banking system. It also aims to maintain price and financial stability.'),
('Banking','What is the history behind the modern credit card?','Before credit cards, people mainly used cash and cheques. In 1950, Diners Club introduced a charge card for business travellers, which became an important step in the development of modern credit cards.'),
('Banking','What are the pros and cons of credit cards? When would it be better to pay with a debit card?','Credit cards are convenient and can help build a credit history, but interest and debt can become expensive. A debit card is better when you want to spend only the money you already have.'),
('Banking','What is the difference between a shareholder and a stakeholder?','A shareholder owns shares in a company. A stakeholder is any person or group affected by the company, such as employees, customers, suppliers or shareholders.'),
('Banking','What was the primary purpose of creating the Diners Club Card in 1950?','It was created to let members pay for meals at participating restaurants without using cash. It was initially aimed at business travellers.'),
('Banking','Why is it important to "do the math" before taking out a loan or making a big purchase?','It helps you understand the total cost, interest and repayment schedule. This reduces the risk of taking on debt you cannot afford.')]
# practice sentences for section 1, sourced/adapted from textbook exercise style
translations=[
('Совет директоров назначил нового генерального директора.','The Board of Directors appointed a new Chief Executive Officer.'),
('Финансовый отдел отвечает за бюджетирование и финансовую отчетность.','The Finance Department is responsible for budgeting and financial reporting.'),
('Компания расширяет свою деятельность на международные рынки.','The company is expanding its operations into international markets.'),
('Перед поездкой необходимо ознакомиться с корпоративной политикой командировок.','Before the trip, it is necessary to become familiar with the corporate travel policy.'),
('Подробный маршрут помогает эффективно управлять временем во время командировки.','A detailed itinerary helps manage time effectively during a business trip.'),
('Международная торговля позволяет странам получать доступ к новым рынкам.','International trade allows countries to access new markets.'),
('Тарифы могут защитить местных производителей, но повысить цены для потребителей.','Tariffs can protect domestic producers but increase prices for consumers.'),
('Центральный банк регулирует денежную массу и влияет на процентные ставки.','The Central Bank regulates the money supply and influences interest rates.'),
('Банки предоставляют кредиты частным лицам и предприятиям.','Banks provide loans to individuals and businesses.'),
('Перед оформлением кредита важно рассчитать общую сумму выплат.','Before taking out a loan, it is important to calculate the total amount of repayments.'),
('Отдел исследований и разработок занимается созданием новых продуктов.','The Research and Development Department is responsible for creating new products.'),
('Компания может столкнуться с задержками рейсов и дополнительными расходами.','A company may face flight delays and additional expenses.'),
('Сравнительное преимущество объясняет выгоды международной специализации.','Comparative advantage explains the benefits of international specialization.'),
('Кредитная карта позволяет оплатить покупку сейчас и вернуть деньги позже.','A credit card allows customers to pay for a purchase now and repay the money later.'),
('Организационная структура показывает, кто кому подчиняется.','An organisational structure shows who reports to whom.')]
# reading practice paragraphs with Russian retelling model
readings=[
{'title':'How companies organize their work','unit':'Company structure','text':'An organisational structure explains how a company is organized. It shows the chain of command, departments and responsibilities. A clear structure helps employees understand their roles and improves communication. As a company grows, it may change its structure to respond to new products, markets and business needs.','ru':'Организационная структура объясняет, как устроена компания. Она показывает систему подчинения, отделы и обязанности. Чёткая структура помогает сотрудникам понимать свои роли и улучшает коммуникацию. По мере роста компания может менять структуру в соответствии с новыми продуктами, рынками и потребностями бизнеса.'},
{'title':'Planning a business trip','unit':'Business trip','text':'A successful business trip requires careful planning. Employees should check the company travel policy, compare transport options and choose suitable accommodation. A detailed itinerary should include meeting times, addresses and travel arrangements. It is also important to research local customs and leave extra time for unexpected delays.','ru':'Успешная командировка требует тщательного планирования. Сотрудники должны ознакомиться с корпоративной политикой командировок, сравнить варианты транспорта и выбрать подходящее жильё. Подробный маршрут должен включать время встреч, адреса и транспортные安排. Также важно изучить местные обычаи и предусмотреть дополнительное время на непредвиденные задержки.'},
{'title':'The global economy and trade','unit':'Global economy','text':'The global economy connects countries through trade, investment and the movement of capital and labour. International trade gives businesses access to larger markets and consumers a wider choice of products. However, global connections can also spread economic problems. Political conflicts and natural disasters may interrupt supply chains and increase costs.','ru':'Мировая экономика связывает страны посредством торговли, инвестиций и движения капитала и рабочей силы. Международная торговля предоставляет компаниям доступ к более крупным рынкам, а потребителям — более широкий выбор товаров. Однако глобальные связи также могут распространять экономические проблемы. Политические конфликты и стихийные бедствия могут нарушать цепочки поставок и повышать затраты.'},
{'title':'Banks in the modern economy','unit':'Banking','text':'Banks play an important role in the modern economy. They accept deposits, provide loans and process payments. Digital services allow customers to manage accounts through websites and mobile applications. At the same time, banks must protect personal data, prevent fraud and manage the risks connected with lending.','ru':'Банки играют важную роль в современной экономике. Они принимают вклады, предоставляют кредиты и обрабатывают платежи. Цифровые услуги позволяют клиентам управлять счетами через сайты и мобильные приложения. В то же время банки должны защищать персональные данные, предотвращать мошенничество и управлять рисками, связанными с кредитованием.'}
]
data={'vocabulary':terms,'definitions':defs,'questions':[{'unit':u,'question':q,'answer':a} for u,q,a in questions],'translations':[{'ru':r,'en':e} for r,e in translations],'readings':readings}
(out/'data.js').write_text('window.EXAM_DATA = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print('vocab',len(terms),'defs',len(defs),'questions',len(questions))
