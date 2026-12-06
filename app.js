// ============ STATE & TEMPLATES ============
const STORAGE_KEY = 'skfit_v1';

const exercisesByGroup = {
  "Грудь": [
    "Жим штанги лёжа",
    "Жим гантелей лёжа",
    "Жим штанги на наклонной скамье",
    "Жим гантелей на наклонной скамье",
    "Разведение гантелей лёжа",
    "Сведение рук в тренажёре",
    "Сведение рук в кроссовере",
    "Отжимания от пола",
    "Отжимания на брусьях",
    "Жим в тренажёре"
  ],
  "Спина": [
    "Подтягивания",
    "Тяга верхнего блока",
    "Тяга штанги в наклоне",
    "Тяга гантели одной рукой",
    "Горизонтальная тяга блока",
    "Тяга Т-грифа",
    "Становая тяга",
    "Тяга прямыми руками",
    "Шраги с гантелями",
    "Гиперэкстензия"
  ],
  "Плечи": [
    "Жим гантелей сидя",
    "Жим штанги стоя",
    "Жим Арнольда",
    "Махи гантелями в стороны",
    "Махи гантелями перед собой",
    "Обратная бабочка",
    "Разведение гантелей в наклоне",
    "Тяга каната к лицу",
    "Подъём руки в сторону на блоке",
    "Жим плеч в тренажёре"
  ],
  "Бицепс": [
    "Подъём штанги на бицепс",
    "Подъём гантелей на бицепс",
    "Молотки",
    "Подъём гантелей на наклонной скамье",
    "Концентрированный подъём гантели",
    "Подъём EZ-штанги",
    "Сгибание рук на скамье Скотта",
    "Сгибание рук на нижнем блоке",
    "Обратные сгибания рук",
    "Сгибание запястий со штангой"
  ],
  "Трицепс": [
    "Разгибание рук на верхнем блоке",
    "Разгибание рук с канатом",
    "Французский жим лёжа",
    "Французский жим с гантелью из-за головы",
    "Разгибание рук из-за головы на блоке",
    "Отжимания на брусьях",
    "Узкий жим штанги лёжа",
    "Разгибание одной руки на блоке",
    "Разгибание руки с гантелью в наклоне",
    "Разгибание рук в тренажёре"
  ],
  "Ноги": [
    "Приседания со штангой",
    "Жим ногами",
    "Разгибание ног в тренажёре",
    "Сгибание ног в тренажёре",
    "Румынская тяга",
    "Выпады с гантелями",
    "Болгарские сплит-приседания",
    "Ягодичный мост",
    "Подъём на носки стоя",
    "Приседания в тренажёре Смита"
  ]
};

// Упражнения, предлагаемые в каждой тренировке независимо от типа.
// Пресс влит в Кардио — секция всегда видна в любой тренировке.
const universalExercises = {
  "Кардио": [
    "Беговая дорожка",
    "Велотренажёр",
    "Эллиптический тренажёр",
    "Гребной тренажёр",
    "Скакалка",
    "Скручивания",
    "Подъём ног в висе",
    "Подъём коленей в упоре",
    "Планка"
  ]
};

// ============ МЕДИА И ОПИСАНИЯ УПРАЖНЕНИЙ ============
// Анимации лежат в репозитории: assets/exercises/<img>.gif
// Если файла нет — в превью показывается только описание.
// ===== Медиа и описания упражнений (ТОП-70) =====
// Старые имена упражнений из прошлой библиотеки сохранены в конце —
// они нужны для превью в уже существующих тренировках.
// Анимации лежат в репозитории: assets/exercises/<img>.gif
// Если файла нет — в превью показывается только описание.
// Структурированное описание: массив секций { title, items }.
// Превью рисует его как нумерованные заголовки с пунктами списка;
// **текст** в пунктах превращается в жирное выделение
const DESC_BENCH_PRESS = [
  { title: 'Настройка', items: [
    'Лягте на горизонтальную скамью так, чтобы глаза находились прямо под грифом.',
    'Ноги на полу, колени согнуты примерно под углом 90\u00B0.',
    'Возьмитесь за гриф хватом **чуть шире плеч** (запястья над локтями).',
    'Сведите лопатки и опустите их, чтобы стабилизировать верхнюю часть спины.',
    'Сохраняйте **естественный прогиб** в пояснице.'
  ]},
  { title: 'Снятие со стоек и опускание', items: [
    'Снимите штангу со стоек и поднимите её над грудью, полностью выпрямив локти.',
    'Вдохните, напрягите мышцы кора и **медленно опустите штангу** на нижнюю часть груди (примерно на уровень сосков), держа локти под углом ~45\u00B0 к туловищу.'
  ]},
  { title: 'Фаза жима', items: [
    'Поднимите штангу вверх по небольшой **дуге** к глазам.',
    'Выдыхайте, когда **напрягаете грудные мышцы и трицепсы**, выпрямляя локти в верхней точке.'
  ]},
  { title: 'Вернитесь в исходное положение и повторите', items: [
    'Сохраняйте напряжение в верхней части спины и повторите заданное количество раз.'
  ]}
];

const exerciseMedia = {
  "Беговая дорожка": { img: "running", desc: "Иди или беги на дорожке. Спина ровная, не держись за поручни — они снижают нагрузку. Скорость и наклон подбирай под пульс." },
  "Велотренажёр": { img: "exercise-bike", desc: "Отрегулируй седло: в нижней точке нога почти прямая. Крути ровным темпом, корпус не раскачивай." },
  "Эллиптический тренажёр": { img: "elliptical", desc: "Встань на платформы, возьмись за ручки и двигайся по эллипсу, синхронно работая руками. Без прыжков, спина ровная." },
  "Гребной тренажёр": { img: "rowing-machine", desc: "Зафиксируй ноги, возьмись за рукоять. Греби в порядке: ноги, корпус, руки — и обратно в обратной последовательности." },
  "Жим от груди сидя в тренажере": { img: "chest-press-machine", desc: "Сядь в тренажёр, возьмись за рукояти на уровне груди. Жми от себя до почти прямых рук и плавно возвращай. Плечи и спина прижаты к спинке." },
  "Жим штанги лежа": { img: "bench-press-flat", desc: DESC_BENCH_PRESS },
  "Жим штанги 45°": { img: "bench-press-incline", desc: "На скамье с наклоном 45° жми штангу вверх перед плечами. Акцент на верх груди." },
  "Пуловер": { img: "pullover", desc: "Лёжа держи гантель над грудью на прямых руках и опускай за голову, растягивая грудные. Верни обратно тем же путём." },
  "Развод гантелей лёжа на доске": { img: "dumbbell-fly", desc: "Лёжа разводи гантели в стороны до лёгкого растяжения и сводите обратно. Локти чуть согнуты всё движение." },
  "Сведение рук перед собой сидя в тренажере": { img: "pec-deck", desc: "Сидя в тренажёре сводите рукояти перед грудью, задержись на секунду и плавно верни. Грудь расправлена." },
  "Бицепс сидя в тренажере": { img: "biceps-machine", desc: "Сядь в тренажёр, положи руки на подушки. Сгибай локти, поднимая рычаг, и плавно опускай." },
  "Гантели на бицепс сидя на скамье из виса": { img: "dumbbell-curl-seated", desc: "Сидя на скамье, руки с гантелями свободно свисают. Сгибай локти, поднимая гантели, без раскачки корпуса." },
  "Молоточки сидя": { img: "hammer-curl-seated", desc: "Сидя поднимай гантели нейтральным хватом (ладони внутрь). Нагружает бицепс и брахиалис." },
  "Молоточки стоя": { img: "hammer-curl-standing", desc: "Стоя поднимай гантели нейтральным хватом — вместе или попеременно. Корпус не раскачивай." },
  "Z-штанга на бицепс сидя": { img: "ez-bar-curl-seated", desc: "Сидя сгибай руки с Z-штангой. Локти прижаты, корпус неподвижен." },
  "Z-штанга на бицепс стоя": { img: "ez-bar-curl-standing", desc: "Стоя поднимай Z-штангу сгибанием локтей. Локти у корпуса, без раскачки." },
  "Гиперэкстензия": { img: "hyperextension", desc: "Лёг лицом вниз на тренажёр, ноги закреплены. Поднимай корпус до прямой линии с ногами, без переразгибания в пояснице." },
  "Подтягивания": { img: "pull-ups", desc: "Возьмись за перекладину хватом чуть шире плеч. Подтянись, выводя грудь к перекладине, и плавно опустись." },
  "Становая": { img: "deadlift", desc: "Наклонись к штанге с прямой спиной, возьмись и встань, разгибая таз и колени. Спина прямая всё движение." },
  "Тяга к груди сидя": { img: "lat-pulldown", desc: "Сидя в тренажёре тяни рукоять к верхней части груди, сводя лопатки. Верни плавно." },
  "Тяга штанги к поясу стоя": { img: "barbell-row", desc: "Наклонись с прямой спиной и тяни штангу к поясу, отводя локти назад. Корпус стабилен." },
  "Шраги": { img: "shrugs", desc: "Держи вес в прямых руках и поднимай плечи к ушам, затем плавно опускай. Руки не сгибаются." },
  "Жим гантели сидя на скамье трицепс вверх": { img: "overhead-triceps-extension", desc: "Сидя держи гантель над головой на прямых руках. Опускай за голову, сгибая локти, и выжимай обратно." },
  "Трицепс стоя на четвереньках на доске гантеля": { img: "triceps-kickback", desc: "В упоре на скамье отводи гантель назад, разгибая руку до конца. Работает только локоть." },
  "Тяга вниз на тренажере трицепс": { img: "triceps-pushdown", desc: "Стоя у блока жми рукоять вниз, разгибая руки до полного выпрямления. Локти прижаты к корпусу." },
  "Французский жим": { img: "french-press", desc: "Лёжа опускай штангу или гантель ко лбу, сгибая локти, и разгибай обратно. Локти смотрят вверх." },
  "Бабочка стоя": { img: "lateral-raise", desc: "Стоя разводи руки в стороны до уровня плеч, слегка согнув локти, и плавно опускай." },
  "Жим гантелей сидя": { img: "dumbbell-shoulder-press", desc: "Сидя выжимай гантели над головой до почти прямых рук и опускай до уровня ушей. Спина прижата к скамье." },
  "Жим штанги стоя": { img: "barbell-shoulder-press", desc: "Стоя выжимай штангу над головой от плеч. Корпус не отклоняй назад, живот напряжён." },
  "Подъем гантели перед собой на прямой руке": { img: "front-raise", desc: "Стоя поднимай прямую руку с гантелью перед собой до уровня плеч и плавно опускай." },
  "Подъем Z-штанги перед собой тяга плечи": { img: "ez-bar-front-raise", desc: "Держи Z-штангу перед собой и поднимай на прямых руках до уровня плеч. Корпус неподвижен." },
  "Выпады с гантелями": { img: "lunges", desc: "Шагни вперёд и опускай заднее колено к полу, передняя нога под углом 90°. Вернись и меняй ногу." },
  "Задний квадрицепс в тренажере": { img: "leg-curl", desc: "Лёг лицом вниз на скамью, заводи пятки к ягодицам, сгибая колени, и плавно возвращай." },
  "Икры": { img: "calf-raise", desc: "Встань носками на платформу и поднимайся на носки до максимума, затем опускайся ниже уровня ступней." },
  "Передний квадрицепс в тренажере": { img: "leg-extension", desc: "Сидя в тренажёре разгибай колени, поднимая рычаг, до полного выпрямления ног. Опускай плавно." },
  "Присед": { img: "squat", desc: "Опускайся, отводя таз назад, до параллели бедра с полом. Спина прямая, колени по линии стоп. Вставай через пятки." },
  "Планка": { img: "plank", desc: "Упор на предплечья и носки, тело — прямая линия. Держи напряжение корпуса, не провисая в пояснице." },
  "Пресс": { img: "crunches", desc: "Лёжа на спине скручивай корпус, отрывая лопатки от пола. Подбородок не тяни к груди." },
  "Бег": { img: "running", desc: "Беги в спокойном темпе, дыша ровно. Корпус слегка вперёд, шаги мягкие." },
  "Скакалка": { img: "jump-rope", desc: "Прыгай на носках невысоко, вращай скакалку кистями. Держи темп ровным." },
  "Жим штанги лёжа": { img: "bench-press-flat", desc: DESC_BENCH_PRESS },
  "Жим штанги на наклонной скамье": { img: "bench-press-incline", desc: "На скамье с наклоном 45° жми штангу вверх перед плечами. Акцент на верх груди." },
  "Разведение гантелей лёжа": { img: "dumbbell-fly", desc: "Лёжа разводи гантели в стороны до лёгкого растяжения и сводите обратно. Локти чуть согнуты всё движение." },
  "Сведение рук в тренажёре": { img: "pec-deck", desc: "Сидя в тренажёре сводите рукояти перед грудью, задержись на секунду и плавно верни. Грудь расправлена." },
  "Жим в тренажёре": { img: "chest-press-machine", desc: "Сядь в тренажёр, возьмись за рукояти на уровне груди. Жми от себя до почти прямых рук и плавно возвращай. Плечи и спина прижаты к спинке." },
  "Тяга верхнего блока": { img: "lat-pulldown", desc: "Сидя в тренажёре тяни рукоять к верхней части груди, сводя лопатки. Верни плавно." },
  "Тяга штанги в наклоне": { img: "barbell-row", desc: "Наклонись с прямой спиной и тяни штангу к поясу, отводя локти назад. Корпус стабилен." },
  "Становая тяга": { img: "deadlift", desc: "Наклонись к штанге с прямой спиной, возьмись и встань, разгибая таз и колени. Спина прямая всё движение." },
  "Шраги с гантелями": { img: "shrugs", desc: "Держи вес в прямых руках и поднимай плечи к ушам, затем плавно опускай. Руки не сгибаются." },
  "Махи гантелями в стороны": { img: "lateral-raise", desc: "Стоя разводи руки в стороны до уровня плеч, слегка согнув локти, и плавно опускай." },
  "Махи гантелями перед собой": { img: "front-raise", desc: "Стоя поднимай прямую руку с гантелью перед собой до уровня плеч и плавно опускай." },
  "Подъём EZ-штанги": { img: "ez-bar-curl-standing", desc: "Стоя поднимай Z-штангу сгибанием локтей. Локти у корпуса, без раскачки." },
  "Разгибание рук на верхнем блоке": { img: "triceps-pushdown", desc: "Стоя у блока жми рукоять вниз, разгибая руки до полного выпрямления. Локти прижаты к корпусу." },
  "Французский жим лёжа": { img: "french-press", desc: "Лёжа опускай штангу или гантель ко лбу, сгибая локти, и разгибай обратно. Локти смотрят вверх." },
  "Французский жим с гантелью из-за головы": { img: "overhead-triceps-extension", desc: "Сидя держи гантель над головой на прямых руках. Опускай за голову, сгибая локти, и выжимай обратно." },
  "Разгибание руки с гантелью в наклоне": { img: "triceps-kickback", desc: "В упоре на скамье отводи гантель назад, разгибая руку до конца. Работает только локоть." },
  "Приседания со штангой": { img: "squat", desc: "Опускайся, отводя таз назад, до параллели бедра с полом. Спина прямая, колени по линии стоп. Вставай через пятки." },
  "Разгибание ног в тренажёре": { img: "leg-extension", desc: "Сидя в тренажёре разгибай колени, поднимая рычаг, до полного выпрямления ног. Опускай плавно." },
  "Сгибание ног в тренажёре": { img: "leg-curl", desc: "Лёг лицом вниз на скамью, заводи пятки к ягодицам, сгибая колени, и плавно возвращай." },
  "Подъём на носки стоя": { img: "calf-raise", desc: "Встань носками на платформу и поднимайся на носки до максимума, затем опускайся ниже уровня ступней." },
  "Скручивания": { img: "crunches", desc: "Лёжа на спине скручивай корпус, отрывая лопатки от пола. Подбородок не тяни к груди." },
  "Жим гантелей лёжа": { img: "dumbbell-bench-press", desc: "Лёжа на скамье держи гантели над грудью ладонями вперёд. Опускай до уровня груди с локтями под ~45° к корпусу и выжимай вверх, сводя гантели над грудью." },
  "Жим гантелей на наклонной скамье": { img: "incline-dumbbell-press", desc: "На скамье с наклоном ~45° выжимай гантели вверх перед плечами. Опускай до уровня верха груди, локти под углом к корпусу. Акцент на верх груди." },
  "Сведение рук в кроссовере": { img: "cable-crossover", desc: "Стоя между блоками, слегка наклонись вперёд и сведи рукояти перед грудью по дуге. Задержись на секунду и плавно отпусти, сохраняя лёгкий изгиб локтей." },
  "Отжимания от пола": { img: "push-up", desc: "Упор лёжа на прямых руках, ладони чуть шире плеч. Опускайся до лёгкого касания грудью пола, локти под ~45° к корпусу, и выжимайся вверх. Корпус — прямая линия." },
  "Отжимания на брусьях": { img: "chest-dips", desc: "В упоре на брусьях опускайся, слегка наклоняя корпус вперёд, пока плечи не окажутся ниже локтей, и выжимайся вверх. Локти не разводи далеко в стороны." },
  "Тяга гантели одной рукой": { img: "dumbbell-row", desc: "В упоре на скамье одной рукой тяни гантель к поясу, отводя локоть назад вдоль корпуса. Опускай плавно до полного растяжения. Спина прямая." },
  "Горизонтальная тяга блока": { img: "seated-cable-row", desc: "Сидя, ноги упёрты в платформу, тяни рукоять к поясу, отводя локти назад и сводя лопатки. Верни рукоять плавно, не выпрямляя спину." },
  "Тяга Т-грифа": { img: "t-bar-row", desc: "Стоя над грифом, возьмись за рукояти и тяни вес к поясу с прямой спиной. Корпус зафиксирован в наклоне, локти идут вдоль тела." },
  "Тяга прямыми руками": { img: "straight-arm-pulldown", desc: "Стоя у верхнего блока, держи канат или рукоять прямыми руками и тяни вниз к бёдрам по дуге. Локти не сгибаются, движение — в плечах." },
  "Жим Арнольда": { img: "arnold-press", desc: "Сидя держи гантели перед плечами ладонями к себе. Выжимай вверх, разворачивая ладони наружу, и в верхней точке они смотрят вперёд. Опускай по тому же пути." },
  "Обратная бабочка": { img: "reverse-pec-deck", desc: "Сидя в тренажёре лицом к спинке сводите рычаги за спину, сводя лопатки. Задержись на секунду и плавно отпусти. Работает задняя дельта." },
  "Разведение гантелей в наклоне": { img: "bent-over-reverse-fly", desc: "Наклонись с прямой спиной почти до горизонтали и разводи гантели в стороны до уровня плеч. Локти слегка согнуты, движение без раскачки." },
  "Тяга каната к лицу": { img: "face-pull", desc: "Стоя у верхнего блока, тяни канат к лицу, разводя руки в стороны и вращая плечи наружу. Локти на уровне плеч, лопатки сводятся в конце." },
  "Подъём руки в сторону на блоке": { img: "cable-lateral-raise", desc: "Стоя боком к нижнему блоку, поднимай прямую руку с рукоятью в сторону до уровня плеч и плавно опускай. Корпус неподвижен." },
  "Жим плеч в тренажёре": { img: "shoulder-press-machine", desc: "Сядь в тренажёр, возьмись за рукояти на уровне плеч и выжимай вверх до почти прямых рук. Опускай плавно до уровня ушей. Спина прижата к спинке." },
  "Подъём штанги на бицепс": { img: "barbell-curl", desc: "Стоя поднимай штангу сгибанием локтей до сокращения бицепса. Локти у корпуса, корпус не раскачивай, опускай плавно." },
  "Подъём гантелей на бицепс": { img: "dumbbell-curl", desc: "Стоя или сидя сгибай руки с гантелями до сокращения бицепса, ладони смотрят вперёд. Опускай плавно, без раскачки корпуса." },
  "Молотки": { img: "hammer-curl", desc: "Поднимай гантели нейтральным хватом — ладони внутрь, как молот. Работает брахиалис и предплечья. Корпус не раскачивай." },
  "Подъём гантелей на наклонной скамье": { img: "incline-dumbbell-curl", desc: "Лёжа на скамье с наклоном ~45°, руки с гантелями свободно свисают. Сгибай локти, поднимая гантели, — в такой позе бицепс растянут сильнее всего." },
  "Концентрированный подъём гантели": { img: "concentration-curl", desc: "Сидя, упрись локтем во внутреннюю поверхность бедра и сгибай руку с гантелью. Движение только в локте, в верхней точке задержись на секунду." },
  "Сгибание рук на скамье Скотта": { img: "preacher-curl", desc: "Положи руки на наклонную подушку скамьи Скотта и сгибай локти с штангой или гантелями. Опускай до полного растяжения бицепса." },
  "Сгибание рук на нижнем блоке": { img: "cable-curl", desc: "Стоя у нижнего блока, тяни рукоять к плечам сгибанием локтей. Локти прижаты к корпусу, опускай плавно против сопротивления." },
  "Обратные сгибания рук": { img: "reverse-curl", desc: "Сгибай руки хватом сверху — ладони смотрят вниз. Работает брахиалис и предплечья. Локти у корпуса, без раскачки." },
  "Сгибание запястий со штангой": { img: "barbell-wrist-curl", desc: "Предплечья на скамье или бёдрах, кисти со штангой свисают. Сгибай и разгибай только кисти — работает предплечье." },
  "Разгибание рук с канатом": { img: "rope-pushdown", desc: "Стоя у верхнего блока, жми канат вниз, разводя концы в стороны в нижней точке. Локти прижаты к корпусу, движение только в локтях." },
  "Разгибание рук из-за головы на блоке": { img: "overhead-cable-triceps-extension", desc: "Стоя спиной к верхнему блоку, наклонись вперёд и разгибай руки из-за головы. Локти направлены вперёд и не расходятся." },
  "Узкий жим штанги лёжа": { img: "close-grip-bench-press", desc: "Ляг на скамью и возьмись за гриф узким хватом — на ширине плеч. Опускай штангу к низу груди с локтями вдоль корпуса и выжимай вверх. Акцент на трицепс." },
  "Разгибание одной руки на блоке": { img: "one-arm-cable-pushdown", desc: "Стоя боком к верхнему блоку, разгибай одну руку вниз до полного выпрямления. Корпус стабилен, работай плавно в обе стороны." },
  "Разгибание рук в тренажёре": { img: "triceps-extension-machine", desc: "Стоя в тренажёре, жми рычаг вниз разгибанием локтей до полного выпрямления рук. Локти прижаты к корпусу, опускай плавно." },
  "Жим ногами": { img: "leg-press", desc: "Сидя в тренажёре, стопы на платформе чуть шире плеч. Выжимай платформу до почти прямых ног и опускай до угла ~90° в коленях. Поясница прижата." },
  "Румынская тяга": { img: "romanian-deadlift", desc: "Держи штангу или гантели на прямых руках и опускай их вдоль ног, отводя таз назад, до растяжения задней поверхности бедра. Спина прямая, колени слегка согнуты." },
  "Болгарские сплит-приседания": { img: "bulgarian-split-squat", desc: "Заднюю стопу положи на скамью позади себя и опускайся на передней ноге до угла ~90° в колене. Вставай через пятку передней ноги." },
  "Ягодичный мост": { img: "glute-bridge", desc: "Лёжа на спине, ноги согнуты, поднимай таз вверх, сжимая ягодицы, до прямой линии с корпусом. В верхней точке задержись на секунду." },
  "Приседания в тренажёре Смита": { img: "smith-machine-squat", desc: "Встань под гриф тренажёра Смита и приседай до параллели бедра с полом. Спина прямая, колени по линии стоп. Направляющая помогает держать траекторию." },
  "Подъём ног в висе": { img: "hanging-leg-raise", desc: "Вися на перекладине, поднимай прямые ноги до уровня таза и выше, скручивая таз вверх. Опускай плавно, без раскачки корпуса." },
  "Подъём коленей в упоре": { img: "knee-raise", desc: "В упоре на локтях поднимай колени к груди, скручивая корпус. Опускай плавно. Плечи не задирай к ушам." },
  "Боковая планка": { img: "side-plank", desc: "Опора на предплечье и бок стопы, тело — прямая линия. Держи корпус напряжённым, таз не провисает. Держи на каждой стороне." },
  "Велосипед": { img: "bicycle-crunch", desc: "Лёжа на спине, руками за головой, поочерёдно тяни локоть к противоположному колену, крутя «педали» ногами. Движение — скручивание корпуса." },
  "Русские скручивания": { img: "russian-twist", desc: "Сидя с приподнятыми стопами, поворачивай корпус в стороны, держа вес или сложенные руки перед грудью. Движение — от корпуса, не от рук." },
  "Скручивания на верхнем блоке": { img: "cable-crunch", desc: "Стоя лицом к верхнему блоку, возьмись за канат у головы и скручивай корпус вниз, сгибаясь в пояснице. Работает пресс — тянуть надо корпусом, не руками." },
  "Обратные скручивания": { img: "reverse-crunch", desc: "Лёжа на спине, поднимай таз, подтягивая колени к груди — работают нижние части пресса. Лопатки остаются на полу." },
  "Колесо для пресса": { img: "ab-wheel-rollout", desc: "В упоре на коленях катись колесом вперёд, вытягивая корпус в прямую линию, не прогибаясь в пояснице. Возвращайся силой пресса." }
};;

function getExerciseDesc(name) {
  const m = exerciseMedia[name];
  return m ? m.desc : 'Описание для этого упражнения пока не добавлено.';
}

// Описание в превью: строка — простой абзац, как раньше;
// массив секций — нумерованные заголовки с пунктами списка
function exDescInline(s) {
  return escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}
function exerciseDescHtml(name) {
  const m = exerciseMedia[name];
  const d = m ? m.desc : null;
  if (!d) return '<p class="ex-preview-desc">Описание для этого упражнения пока не добавлено.</p>';
  if (typeof d === 'string') return `<p class="ex-preview-desc">${escapeHtml(d)}</p>`;
  return d.map((sec, i) => `
      <div class="ex-desc-sec">
        <div class="ex-desc-sec-title">${i + 1}. ${escapeHtml(sec.title)}</div>
        <ul>${sec.items.map(it => `<li>${exDescInline(it)}</li>`).join('')}</ul>
      </div>`).join('');
}

// Группы мышц, доступные при создании тренировки. Порядок в списке —
// канонический: он задаёт порядок групп в названии тренировки
const MUSCLE_GROUPS = ["Грудь", "Спина", "Ноги", "Кардио", "Бицепс", "Трицепс", "Плечи"];

// Чип «Другое» — особый режим: тренировка без привязки к группам,
// в выборе упражнений показываются все известные упражнения
const OTHER_CHIP = 'Другое';

// Единый формат названий: пробелы нормализованы, тире всегда " - ",
// каждая часть начинается с большой буквы
function formatTitle(title) {
  return String(title || '')
    .replace(/\s+/g, ' ').trim()
    .replace(/\s*[-–—]\s*/g, ' - ')
    .split(' - ')
    .map(part => part.trim() ? part.trim().charAt(0).toUpperCase() + part.trim().slice(1) : '')
    .filter(Boolean)
    .join(' - ');
}

const state = {
  trainings: [],
  tombstones: [], // id удалённых тренировок — чтобы удаление не «воскресало» при слиянии с облаком
  view: 'home',
  currentTrainingId: null,
  currentExerciseId: null,
  timer: { deadline: null, total: 0, intervalId: null },
  progressExercise: null,
  modal: null,
  calendarDate: new Date(),
};

// ============ UTILS ============
const $ = (sel, root = document) => root.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ============ ВИБРООТКЛИК ============
// Виброотклик в духе таптиков iOS. На Android работает нативная Vibration API;
// на iPhone Safari её нет (Apple не открывает вибрацию веб-страницам) —
// там функция тихо ничего не делает, приложение продолжает работать.
// Переключатель — в настройках: ключ '0' означает «выключено»
const HAPTIC_KEY = 'skfit_haptic_v1';
function isHapticOn() {
  try { return localStorage.getItem(HAPTIC_KEY) !== '0'; } catch (e) { return true; }
}
function setHapticOn(v) {
  try {
    if (v) localStorage.removeItem(HAPTIC_KEY); // по умолчанию включена — ключ не храним
    else localStorage.setItem(HAPTIC_KEY, '0');
  } catch (e) {}
}
function toggleHaptic() {
  const next = !isHapticOn();
  setHapticOn(next);
  const sw = document.getElementById('haptic-switch');
  if (sw) sw.classList.toggle('on', next);
  if (next) haptic(20); // тик-подтверждение: сразу понятно, что вибрация включилась
}
const haptic = (pattern = 10) => {
  try {
    if (!isHapticOn()) return;
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (e) {}
};

function formatDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  const days = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
  const months = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatShortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  const months = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ============ ГЛОБАЛЬНЫЙ ОТКЛИК КНОПОК ============
// Одно правило на все кнопки приложения: нажатие чуть утапливает
// и притемняет кнопку, возврат плавный. Работает и для будущих кнопок.
(function () {
  const s = document.createElement('style');
  s.id = 'global-button-press';
  s.textContent = `
    button {
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
      transition: transform .08s ease, filter .08s ease, opacity .08s ease !important;
    }
    button:active { transform: scale(0.97); filter: brightness(0.8); }
    button:disabled { opacity: .5; transform: none; filter: none; }
  `;
  document.head.appendChild(s);
})();

// ============ ПЛАВНОЕ УДАЛЕНИЕ СТРОК ============
// Строка уезжает влево за красную панель, затем схлопывается по высоте,
// остальные строки плавно подтягиваются вверх. Работает для всех свайп-списков.
(function () {
  const s = document.createElement('style');
  s.id = 'swipe-remove-anim';
  s.textContent = `
    .swipe-container { transition: height .26s cubic-bezier(0.2,0.8,0.2,1), margin-bottom .26s cubic-bezier(0.2,0.8,0.2,1), opacity .24s ease; }
    .swipe-container.removing { pointer-events: none; }
    .swipe-container.removing .swipe-content {
      transform: translateX(-110%) !important;
      opacity: 0;
      transition: transform .2s cubic-bezier(0.4,0,1,1), opacity .2s ease;
    }
    .swipe-container.removing .delete-action { opacity: 0; transition: opacity .2s ease; }
    .swipe-container.removing::before, .swipe-container.removing::after { opacity: 0; }
    /* во время перетаскивания пальцем плавность отключена — плашка следует за пальцем 1:1 */
    .swipe-content.dragging { transition: none !important; }
  `;
  document.head.appendChild(s);
})();

function animateRemove(container, after) {
  if (!container || !container.classList) { after(); return; }
  container.style.height = container.offsetHeight + 'px';
  container.style.overflow = 'hidden';
  container.classList.add('removing');
  setTimeout(() => {
    container.style.height = '0px';
    container.style.marginBottom = '0px';
    container.style.opacity = '0';
  }, 210);
  setTimeout(after, 470);
}

// ============ ДИАЛОГ ПОДТВЕРЖДЕНИЯ (вместо нативного confirm) ============
// Нативный confirm() блокирует страницу: свайпнутая плашка «замерзает»
// открытой, пока окно не закрыто. Свой диалог ничего не блокирует — строка
// успевает спокойно отъехать на место. Вид — как у системного алерта iOS.
function showConfirm(message, { okLabel = 'OK', cancelLabel = 'Отмена', danger = false } = {}) {
  return new Promise(resolve => {
    const ov = document.createElement('div');
    ov.className = 'ios-confirm-overlay';
    ov.innerHTML = `
      <div class="ios-confirm" role="alertdialog" aria-live="assertive">
        <div class="ios-confirm-msg">${escapeHtml(message)}</div>
        <div class="ios-confirm-actions">
          <button type="button" class="ios-confirm-cancel">${escapeHtml(cancelLabel)}</button>
          <button type="button" class="ios-confirm-ok${danger ? ' danger' : ''}">${escapeHtml(okLabel)}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    // Двойной rAF: класс навешивается после вставки в DOM — иначе браузер
    // может склеить появление и переход, и анимация не проиграется
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('open')));
    const done = v => {
      ov.classList.remove('open');
      setTimeout(() => ov.remove(), 200);
      resolve(v);
    };
    ov.querySelector('.ios-confirm-cancel').addEventListener('click', () => done(false));
    ov.querySelector('.ios-confirm-ok').addEventListener('click', () => done(true));
    ov.addEventListener('click', e => { if (e.target === ov) done(false); });
  });
}

// Строка под подтверждением спокойно закрывается: снимаем классы свайпа
// и драга — дальше работает штатный transition у .swipe-content
function closeSwipeRow(container) {
  if (!container) return;
  const content = container.querySelector('.swipe-content');
  if (content) { content.classList.remove('swiped'); content.classList.remove('swiped-rep'); content.style.transform = ''; }
  container.classList.remove('drag-rep'); container.classList.remove('drag-del');
}

// ============ AUTH + STORAGE (Supabase) ============
const SUPABASE_URL = 'https://lndhlbcqmyglckulqpik.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_D5O2wazuuM4F1OwjOpbKaA_Ne0G62K5';
const MIGRATION_ID = 'default';
const MIGRATION_MARKER = 'skfit_migrated_v1';

let sb = null;
try {
  if (typeof supabase !== 'undefined') {
    sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch (e) { console.error('supabase init error', e); }

let currentUser = null;
let authReady = false;
let cloudSyncTimer = null;
// Снимок последней сохранённой версии: persistLocal сверяет с ним
// и ставит метку updatedAt только реально изменившимся тренировкам
let localShadow = null;

// Кэш в localStorage — свой на каждый аккаунт
function cacheKey() { return currentUser ? `skfit_v1_${currentUser.id}` : STORAGE_KEY; }

// «Грязный» флаг: есть изменения, которые ещё не дошли до облака.
// Живёт в localStorage — переживает перезапуск приложения и офлайн-сессии
function dirtyKey() { return currentUser ? `skfit_dirty_${currentUser.id}` : STORAGE_KEY + '_dirty'; }
function markDirty() { try { localStorage.setItem(dirtyKey(), '1'); } catch (e) {} }
function clearDirty() { try { localStorage.removeItem(dirtyKey()); } catch (e) {} }
function isDirty() { try { return localStorage.getItem(dirtyKey()) === '1'; } catch (e) { return false; } }

function normalizeTitles() {
  let changed = false;
  state.trainings.forEach(t => {
    const formatted = formatTitle(t.title);
    if (formatted !== t.title) { t.title = formatted; changed = true; }
  });
  if (changed) persistLocal();
}

async function initAuth() {
  if (!sb) { authReady = true; render(); return; }
  try {
    const { data } = await sb.auth.getSession();
    if (data && data.session && data.session.user) {
      currentUser = data.session.user;
      loadLocal();
      render();
      syncFromCloud();
    }
  } catch (e) { console.error('auth check error', e); }
  authReady = true;
  render();
}

function loadLocal() {
  localShadow = null;
  try {
    const raw = localStorage.getItem(cacheKey());
    if (raw) {
      const parsed = JSON.parse(raw);
      state.trainings = parsed.trainings || [];
      state.tombstones = parsed.tombstones || [];
      normalizeTitles();
    }
  } catch (e) { console.error('load error', e); }
  // Снимок = то, что сейчас на диске: следующий persist отметит только реальные правки
  if (!localShadow) {
    localShadow = JSON.parse(JSON.stringify({ trainings: state.trainings, tombstones: state.tombstones || [], version: 1 }));
  }
}

// Локальный кэш: работает мгновенно и офлайн
function persistLocal() {
  try {
    // Помечаем изменившиеся с прошлой записи тренировки: метка нужна,
    // чтобы при слиянии облака и кэша выбрать свежую версию
    if (localShadow) {
      const prev = new Map(localShadow.trainings.map(t => [t.id, JSON.stringify(t)]));
      for (const t of state.trainings) {
        if (prev.get(t.id) === JSON.stringify(t)) continue;
        t.updatedAt = new Date().toISOString();
      }
    }
    const blob = { trainings: state.trainings, tombstones: state.tombstones || [], version: 1 };
    const str = JSON.stringify(blob);
    localStorage.setItem(cacheKey(), str);
    localShadow = JSON.parse(str);
  } catch (e) { console.error('save error', e); }
}

// persist вызывается из всех мест изменения данных
function persist() {
  persistLocal();
  markDirty(); // флаг снимает только pushToCloud после успешной выгрузки
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(pushToCloud, 1500); // дебаунс: не спамим базу на каждое нажатие
}

// Слияние двух массивов тренировок по id: без конфликтов — просто объединение,
// при конфликте (id есть в обоих) побеждает версия с более поздним updatedAt
function newerTraining(a, b) {
  const ta = a.updatedAt || '', tb = b.updatedAt || '';
  if (ta === tb) return a; // меток нет или равны — считаем локальную свежей
  return ta > tb ? a : b;
}
function mergeTrainings(local, cloud, tomb) {
  const byId = new Map();
  for (const t of (cloud || [])) if (!tomb.has(t.id)) byId.set(t.id, t);
  for (const t of (local || [])) {
    if (tomb.has(t.id)) continue;
    const c = byId.get(t.id);
    if (!c) byId.set(t.id, t);
    else byId.set(t.id, newerTraining(t, c));
  }
  return [...byId.values()];
}

// Тренировки, пропавшие из списка (импорт, «удалить все») — надгробия,
// иначе слияние вернёт их из облака на этом и других устройствах
function tombstoneMissing(newList) {
  state.tombstones = state.tombstones || [];
  const keep = new Set((newList || []).map(t => t.id));
  for (const t of state.trainings) {
    if (!keep.has(t.id) && !state.tombstones.includes(t.id)) state.tombstones.push(t.id);
  }
}

async function syncFromCloud() {
  if (!sb || !currentUser) return;
  try {
    const { data, error } = await sb.from('user_state')
      .select('data').eq('user_id', currentUser.id).maybeSingle();
    if (error) throw error;
    if (data && data.data && Array.isArray(data.data.trainings)) {
      const cloudTrainings = data.data.trainings;
      const cloudTomb = Array.isArray(data.data.tombstones) ? data.data.tombstones : [];
      state.tombstones = [...new Set([...(state.tombstones || []), ...cloudTomb])];
      // облако и кэш сливаются по id: офлайн-тренировки и правки не теряются,
      // при конфликте побеждает более свежая версия (по updatedAt)
      state.trainings = mergeTrainings(state.trainings, cloudTrainings, new Set(state.tombstones));
      normalizeTitles();
      const sameAsCloud = JSON.stringify(state.trainings) === JSON.stringify(cloudTrainings);
      // сохраняем объединённое состояние, не перетирая метки времени облачных версий
      localShadow = JSON.parse(JSON.stringify({ trainings: state.trainings, tombstones: state.tombstones, version: 1 }));
      persistLocal();
      // в объединении есть локальные данные, которых нет в облаке, — выгружаем
      if (!sameAsCloud) await pushToCloud();
      // пропуск подтягиваем с аккаунта, только если на устройстве его нет:
      // так код, отсканированный офлайн, не перетирается облачным
      if (data.data.gymPass && !getGymPass()) saveGymPass(data.data.gymPass);
    } else if (state.trainings.length || (state.tombstones || []).length) {
      // в облаке пусто — выгружаем локальные данные
      await pushToCloud();
    } else {
      await migrateFromShared();
    }
    clearDirty();
    render();
  } catch (e) {
    console.error('cloud sync error', e);
    // офлайн или ошибка сети — остаёмся на localStorage; dirty-флаг сохранён,
    // данные уйдут в облако при следующем запуске, возврате в приложение
    // или событии online
  }
}

// Одноразовая миграция: переносим общие данные из старой таблицы app_state в аккаунт
async function migrateFromShared() {
  if (!sb || !currentUser) return;
  if (localStorage.getItem(MIGRATION_MARKER)) return;
  try {
    const { data, error } = await sb.from('app_state')
      .select('data').eq('id', MIGRATION_ID).maybeSingle();
    localStorage.setItem(MIGRATION_MARKER, '1'); // в любом случае больше не спрашиваем
    if (error) return;
    if (data && data.data && Array.isArray(data.data.trainings) && data.data.trainings.length) {
      const ok = await showConfirm(`Найдены общие данные (${data.data.trainings.length} тренировок). Перенести их в этот аккаунт?`);
      if (!ok) return;
      state.trainings = data.data.trainings;
      normalizeTitles();
      persistLocal();
      await pushToCloud();
      render();
    }
  } catch (e) { console.error('migration error', e); }
}

async function pushToCloud() {
  if (!sb || !currentUser) return false;
  try {
    const { error } = await sb.from('user_state').upsert({
      user_id: currentUser.id,
      email: currentUser.email || null,
      data: {
        trainings: state.trainings,
        tombstones: state.tombstones || [],
        gymPass: getGymPass(),
        version: 1
      },
      updated_at: new Date().toISOString()
    });
    if (error) throw error; // ошибка сети или базы — раньше она терялась молча
    clearDirty();
    return true;
  } catch (e) {
    console.error('cloud push error', e);
    return false;
  }
}

async function signUp() {
  if (!sb) return alert('Библиотека Supabase не загрузилась');
  const email = $('#auth-email').value.trim();
  const password = $('#auth-password').value;
  if (!email || !password) return alert('Заполните почту и пароль');
  if (password.length < 6) return alert('Пароль — минимум 6 символов');
  const { error } = await sb.auth.signUp({ email, password });
  if (error) return alert('Ошибка регистрации: ' + error.message);
  // если подтверждение почты выключено, сессия уже создана — входим сразу
  await signIn();
}

async function signIn() {
  if (!sb) return alert('Библиотека Supabase не загрузилась');
  const email = $('#auth-email').value.trim();
  const password = $('#auth-password').value;
  if (!email || !password) return alert('Заполните почту и пароль');
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return alert('Ошибка входа: ' + error.message);
  const { data } = await sb.auth.getSession();
  currentUser = data.session.user;
  state.trainings = [];
  state.view = 'home';
  loadLocal();
  render();
  syncFromCloud();
}

async function signOut() {
  if (!sb) return;
  try { await sb.auth.signOut(); } catch (e) { console.error('signout error', e); }
  currentUser = null;
  state.trainings = [];
  state.view = 'home';
  closeModal();
  render();
}

// ============ DATA HELPERS ============
function getCurrentTraining() { return state.trainings.find(t => t.id === state.currentTrainingId); }
function getCurrentExercise() {
  const t = getCurrentTraining();
  return t ? t.exercises.find(e => e.id === state.currentExerciseId) : null;
}
function allExerciseNames() {
  const s = new Set();
  for (const t of state.trainings) for (const e of t.exercises) s.add(e.name);
  return [...s].sort();
}
function getPreviousSetsForExercise(name, excludeTrainingId) {
  const list = [...state.trainings]
    .filter(t => t.id !== excludeTrainingId && t.exercises.some(e => e.name === name))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  for (const t of list) {
    const ex = t.exercises.find(e => e.name === name);
    if (ex && ex.sets.length) return { date: t.date, sets: ex.sets };
  }
  return null;
}

function setText(s) {
  if (s.distance) return `${s.distance} м`;
  if (s.weight && s.reps) return `${s.weight} кг × ${s.reps}`;
  if (s.reps) return `${s.reps} раз`;
  return '—';
}
function summarySets(sets) {
  const items = sets.slice(0, 3).map(setText);
  return items.join(', ') + (sets.length > 3 ? '…' : '');
}

// ============ STATS & GROUPING ============
function getWeightDynamics() {
  const sorted = state.trainings
    .filter(t => t.bodyWeight)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const last5 = sorted.slice(-5);
  if (last5.length === 0) return { historyHtml: '<span class="weight-empty">Нет данных</span>', diffHtml: '—' };

  const historyHtml = last5
    .map(t => `<span class="weight-point"><span class="weight-point-value">${t.bodyWeight.toFixed(1)}</span><span class="weight-point-date">${formatShortDate(t.date)}</span></span>`)
    .join('<span class="weight-arrow">→</span>');

  const diff = last5.length >= 2 ? last5[last5.length - 1].bodyWeight - last5[0].bodyWeight : 0;

  let diffHtml = '—';
  if (diff > 0) diffHtml = `<span class="trend-up">↑ +${diff.toFixed(1)} кг</span>`;
  else if (diff < 0) diffHtml = `<span class="trend-down">↓ ${Math.abs(diff).toFixed(1)} кг</span>`;

  return { historyHtml, diffHtml };
}

function getLatestPR() {
  const maxWeights = {};
  let latestPR = null;

  const sorted = [...state.trainings].sort((a, b) => new Date(a.date) - new Date(b.date));

  for (const t of sorted) {
    for (const ex of t.exercises) {
      let hasPR = false;
      let bestInWorkout = 0;
      for (const s of ex.sets) {
        if (s.weight) {
          if (!maxWeights[ex.name] || s.weight > maxWeights[ex.name]) {
            maxWeights[ex.name] = s.weight;
            hasPR = true;
          }
          if (s.weight > bestInWorkout) bestInWorkout = s.weight;
        }
      }
      if (hasPR) {
        latestPR = { name: ex.name, weight: bestInWorkout, date: t.date };
      }
    }
  }
  return latestPR;
}

// Сборка содержимого одного месяца (шапка, дни недели, сетка) —
// нужна и для текущей панели, и для соседних, которые ждут за краями
function calPanelHtml(year, month) {
  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const now = new Date();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
  const todayDay = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const activeDates = {}; // day -> trainingId
  state.trainings.forEach(t => {
    const [y, m, dd] = t.date.split('-');
    if (parseInt(y) === year && parseInt(m) === month + 1) activeDates[parseInt(dd)] = t.id;
  });
  let html = '<div class="heatmap-grid">';
  const firstDay = new Date(year, month, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  // Пустые клетки сетки заполняются днями соседних месяцев, приглушённо
  // (как в системном календаре iOS): начало закрывает предыдущий месяц,
  // хвост — следующий. Если в приглушённый день есть тренировка, ячейка
  // подсвечена и тап по ней листает карусель на тот месяц и открывает превью
  const monthInfo = (delta) => {
    const d = new Date(year, month + delta, 1);
    const y2 = d.getFullYear(), m2 = d.getMonth();
    const days = new Date(y2, m2 + 1, 0).getDate();
    const active = {};
    state.trainings.forEach(t => {
      const [yy, mm, dd] = t.date.split('-');
      if (parseInt(yy) === y2 && parseInt(mm) === m2 + 1) active[parseInt(dd)] = t.id;
    });
    const isNow = now.getFullYear() === y2 && now.getMonth() === m2;
    return { days, active, isNow };
  };
  const prevM = monthInfo(-1), nextM = monthInfo(1);
  const dimCell = (day, info, delta) => {
    const tid = info.active[day];
    let cls = 'heatmap-cell dim';
    if (tid) cls += ' active';
    if (info.isNow && day === todayDay) cls += ' today';
    const onClick = tid ? ` onclick="calOpenAdjacent(${delta}, '${tid}')"` : '';
    return `<div class="${cls}"${onClick}>${day}</div>`;
  };
  for (let i = 0; i < offset; i++) html += dimCell(prevM.days - offset + 1 + i, prevM, -1);
  for (let day = 1; day <= daysInMonth; day++) {
    const isActive = activeDates[day];
    const isToday = isCurrentMonth && day === todayDay;
    let cls = 'heatmap-cell';
    if (isActive) cls += ' active';
    if (isToday) cls += ' today';
    const onClick = isActive ? ` onclick="openWorkoutPreview('${isActive}')"` : '';
    html += `<div class="${cls}"${onClick}>${day}</div>`;
  }
  // Добивка до полных 42 ячеек (6 недель): все месяцы рендерятся
  // одной высоты, поэтому виджет не прыгает при перелистывании
  const fill = 42 - offset - daysInMonth;
  for (let i = 0; i < fill; i++) html += dimCell(i + 1, nextM, 1);
  html += '</div>';
  return `
    <div class="calendar-header">
      <div class="calendar-title">${monthNames[month]} ${year}</div>
      <button class="calendar-today-btn" style="visibility:${isCurrentMonth ? 'hidden' : 'visible'}" onclick="goToTodayMonth()">Сегодня</button>
    </div>
    <div class="calendar-weekdays">
      <div>Пн</div><div>Вт</div><div>Ср</div><div>Чт</div><div>Пт</div><div>Сб</div><div>Вс</div>
    </div>
    ${html}`;
}

// Тап по приглушённому дню соседнего месяца: сдвигаем месяц, перестраиваем
// карточку календаря (без сброса прокрутки) и открываем превью тренировки.
// Страховка от случайного тапа после драга живёт внутри openWorkoutPreview
function calOpenAdjacent(delta, workoutId) {
  const d = new Date(state.calendarDate);
  d.setMonth(d.getMonth() + delta);
  state.calendarDate = d;
  const card = document.getElementById('calendar-card');
  if (card) card.outerHTML = getHeatmap();
  openWorkoutPreview(workoutId);
}

function getHeatmap() {
  const d = state.calendarDate;
  const y = d.getFullYear(), m = d.getMonth();
  const p = new Date(y, m - 1, 1), n = new Date(y, m + 1, 1); // соседи — переход через год считается сам
  return `
    <div class="heatmap-card" id="calendar-card">
      <div id="cal-viewport">
        <div class="cal-panel cal-prev cal-side">${calPanelHtml(p.getFullYear(), p.getMonth())}</div>
        <div class="cal-panel cal-current">${calPanelHtml(y, m)}</div>
        <div class="cal-panel cal-next cal-side">${calPanelHtml(n.getFullYear(), n.getMonth())}</div>
      </div>
    </div>`;
}

// Программный «прокат» карусели без пальца — для кнопки «Сегодня»
let calAnimating = false;

function snapToMonth(delta) {
  if (calAnimating || calDrag) return;
  const card = document.getElementById('calendar-card');
  if (!card) {
    const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta);
    state.calendarDate = dd; render(); return;
  }
  calAnimating = true;
  const dir = delta > 0 ? 1 : -1;
  const cur = card.querySelector('.cal-current');
  const w = cur.parentElement.clientWidth || 300;
  cur.style.transition = 'transform .22s ease-in, opacity .22s ease-in';
  cur.style.transform = `translateX(${-dir * w}px)`;
  cur.style.opacity = '0';
  setTimeout(() => {
    const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta);
    state.calendarDate = dd;
    const c2 = document.getElementById('calendar-card');
    if (c2) {
      c2.outerHTML = getHeatmap(); // прокрутка страницы не сбрасывается
      const nc = document.getElementById('calendar-card').querySelector('.cal-current');
      nc.style.transition = 'none';
      nc.style.transform = `translateX(${dir * w}px)`;
      void nc.offsetHeight; // фиксируем стартовую позицию, иначе переход не сработает
      nc.style.transition = 'transform .3s cubic-bezier(0.32, 0.72, 0, 1)';
      nc.style.transform = 'translateX(0)';
    }
    calAnimating = false;
  }, 230);
}

function goToTodayMonth() {
  // Направление листалки — по тому, насколько далеко мы от текущего месяца
  const d = new Date(state.calendarDate);
  const now = new Date();
  const diff = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
  if (diff === 0) return;
  snapToMonth(diff);
}

function renderTrainingList(sorted) {
  const grouped = {};
  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  sorted.forEach(t => {
    const d = new Date(t.date + 'T12:00:00');
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(t);
  });

  let listHtml = '';
  for (const [month, trainings] of Object.entries(grouped)) {
    listHtml += `<div class="month-header">${month}</div>`;
    listHtml += trainings.map(t => {
      return `
        <div class="swipe-container" data-training-id="${t.id}">
          <button class="repeat-action" onclick="event.stopPropagation(); repeatTraining('${t.id}', this.closest('.swipe-container'))">Повторить</button>
          <button class="delete-action" onclick="event.stopPropagation(); deleteTraining('${t.id}', this.closest('.swipe-container'))">Удалить</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'openTraining', '${t.id}')">
            <div class="list-item-main">
              <div class="list-item-title">${escapeHtml(t.title)}</div>
              <div class="list-item-sub">${formatShortDate(t.date)}${t.bodyWeight ? ` · ${t.bodyWeight} кг` : ''} · ${t.exercises.length} упр.</div>
            </div>
            <div class="chevron">›</div>
          </div>
        </div>
      `;
    }).join('');
  }
  return listHtml;
}

// ============ RENDER ============
function viewAuth() {
  return `
    <style>
      #auth-email:focus, #auth-password:focus { border-color:#2f81f7 !important; background:#1e1e20 !important; }
      html, body { overscroll-behavior: none; }
    </style>
    <div style="position:fixed;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:24px">
      <div style="width:100%;max-width:340px">
        <h1 style="text-align:center;margin-bottom:6px">SKFit</h1>
        <p class="muted" style="text-align:center;margin-bottom:28px">Войдите, чтобы синхронизировать тренировки между устройствами</p>
        <label style="display:block;font-size:13px;color:#9a9a9a;margin:0 0 6px 2px">Почта</label>
        <input id="auth-email" type="email" inputmode="email" autocapitalize="none" autocomplete="username" placeholder="name@yandex.ru" style="display:block;width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;color:#f5f5f5;background:#1c1c1e;border:1px solid #333;border-radius:10px;outline:none;margin-bottom:14px">
        <label style="display:block;font-size:13px;color:#9a9a9a;margin:0 0 6px 2px">Пароль</label>
        <input id="auth-password" type="password" autocomplete="current-password" placeholder="••••••••" style="display:block;width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;color:#f5f5f5;background:#1c1c1e;border:1px solid #333;border-radius:10px;outline:none">
        <button class="primary" style="width:100%;display:block;margin-top:20px;margin-bottom:0" onclick="signIn()">Войти</button>
        <button class="secondary" style="width:100%;display:block;margin-top:6px;margin-bottom:0" onclick="signUp()">Создать аккаунт</button>
      </div>
    </div>
  `;
}

function render() {
  const app = $('#app');
  if (!authReady) { app.innerHTML = '<p class="muted" style="padding:24px">Загрузка…</p>'; return; }
  if (!currentUser) { document.body.style.overflow = 'hidden'; app.innerHTML = viewAuth(); return; }
  document.body.style.overflow = '';
  if (state.view === 'home') app.innerHTML = viewHome();
  else if (state.view === 'all') app.innerHTML = viewAllTrainings();
  else if (state.view === 'training') app.innerHTML = viewTraining();
  else if (state.view === 'exercise') app.innerHTML = viewExercise();
  else if (state.view === 'progress') app.innerHTML = viewProgress();
  renderModal();
  renderTimer();
}

function viewHome() {
  const weightDyn = getWeightDynamics();
  const heatmap = getHeatmap();
  const pr = getLatestPR();

  const sorted = [...state.trainings].sort((a, b) => new Date(b.date) - new Date(a.date));
  const recentHtml = renderTrainingList(sorted.slice(0, 3));

  const prHtml = pr 
    ? `<div class="pr-name">${escapeHtml(pr.name)}</div>
       <div class="stat-value">${pr.weight} кг</div>
       <div class="pr-date">${formatShortDate(pr.date)}</div>`
    : `<div class="stat-value">—</div><div class="stat-label">Нет данных</div>`;

  return `
    <header class="header">
      <button class="icon-btn" onclick="openGymPass()" aria-label="Пропуск в спортзал" style="width:auto; padding:0 10px; font-size:15px; font-weight:600; color:var(--accent);">Пропуск</button>
      <h1>SKFit</h1>
      <div class="header-actions">
        <button class="icon-btn" onclick="showProgress()" aria-label="Прогресс">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V13M10 20V6M16 20V10M2 20h20"/></svg>
        </button>
        <button class="icon-btn" onclick="openSettings()" aria-label="Настройки">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7h5M14 7h7M3 17h9M18 17h3"/><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>
        </button>
      </div>
    </header>
    <main class="content">
      
      <!-- ДАШБОРД -->
      <div class="stats-grid">
        <div class="stat-card stat-card-count" onclick="openAllTrainings()">
          <div class="stat-value">${state.trainings.length}</div>
          <div class="stat-label">Тренировок</div>
        </div>
        <div class="stat-card">
          ${prHtml}
        </div>

        <!-- Динамика веса -->
        <div class="stat-card stat-card-full weight-card">
          <div class="stat-label weight-label">Динамика веса</div>
          <div class="weight-history">${weightDyn.historyHtml}</div>
          <div class="weight-diff">${weightDyn.diffHtml}</div>
        </div>
      </div>

      <!-- КАЛЕНДАРЬ -->
      ${heatmap}

      <!-- ПОСЛЕДНИЕ ТРЕНИРОВКИ -->
      <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:8px;">
         <h2 class="section-title" style="margin:0;">Последние тренировки</h2>
         <span style="color:var(--accent); font-size:14px; cursor:pointer;" onclick="openAllTrainings()">Все ></span>
      </div>
      ${sorted.length === 0 ? '<p class="muted">Нет тренировок</p>' : recentHtml}

    </main>
    <button class="fab" onclick="openAddTraining()">+</button>
  `;
}

function viewAllTrainings() {
  const sorted = [...state.trainings].sort((a, b) => new Date(b.date) - new Date(a.date));
  return `
    <header class="header">
      <button class="icon-btn" onclick="goHome()">‹</button>
      <h1>Все тренировки</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      ${sorted.length === 0 ? '<p class="muted">Нет тренировок</p>' : renderTrainingList(sorted)}
    </main>
  `;
}

function viewTraining() {
  const t = getCurrentTraining();
  if (!t) { state.view = 'home'; return viewHome(); }
  return `
    <header class="header">
      <button class="icon-btn" onclick="backToHomeOrAll()">‹</button>
      <h1>${escapeHtml(t.title)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <div class="info-card">
        <div class="info-row">
          <span>Дата</span>
          <input type="date" value="${t.date}" onchange="updateTrainingDate('${t.id}', this.value)">
        </div>
        <div class="info-row">
          <span>Вес тела</span>
          <input type="number" step="0.1" inputmode="decimal" value="${t.bodyWeight || ''}" placeholder="кг" onchange="updateTrainingWeight('${t.id}', this.value)">
        </div>
        <div class="info-row">
          <span>Название</span>
          <input type="text" value="${escapeHtml(t.title)}" onchange="updateTrainingTitle('${t.id}', this.value)">
        </div>
      </div>
      <h2 class="section-title">Упражнения</h2>
      ${t.exercises.length === 0 ? '<p class="muted">Нет упражнений. Добавь первое!</p>' : t.exercises.map(e => `
        <div class="swipe-container" data-exercise-id="${e.id}">
          <button class="delete-action" onclick="event.stopPropagation(); deleteExercise('${e.id}', this.closest('.swipe-container'))">Удалить</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'openExercise', '${e.id}')">
            <div class="list-item-main">
              <div class="list-item-title">${escapeHtml(e.name)}</div>
              <div class="list-item-sub">${e.sets.length ? summarySets(e.sets) : 'нет подходов'}</div>
            </div>
            <div class="chevron">›</div>
          </div>
        </div>
      `).join('')}
      <button class="secondary" onclick="openAddExercise()">+ Добавить упражнение</button>
    </main>
  `;
}

function viewExercise() {
  const t = getCurrentTraining();
  const e = getCurrentExercise();
  if (!t || !e) { state.view = 'home'; return viewHome(); }
  const prev = getPreviousSetsForExercise(e.name);
  return `
    <header class="header">
      <button class="icon-btn" onclick="backToTraining()">‹</button>
      <h1>${escapeHtml(e.name)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      ${prev && prev.date !== t.date ? `
        <div class="info-card">
          <div class="info-row"><span>Прошлый раз · ${formatDate(prev.date)}</span></div>
          <div class="info-row" style="font-size:13px;color:var(--fg-2)">${prev.sets.map(setText).join(' · ')}</div>
        </div>
      ` : ''}
      <h2 class="section-title">Подходы</h2>
      ${e.sets.length === 0 ? '<p class="muted">Нет подходов</p>' : e.sets.map((s, i) => `
        <div class="swipe-container" data-set-id="${s.id}">
          <button class="delete-action" onclick="event.stopPropagation(); deleteSet('${s.id}', this.closest('.swipe-container'))">Удалить</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'editSet', '${s.id}')">
            <div class="set-index">${i + 1}</div>
            <div class="list-item-main">
              <div class="list-item-title">${setText(s)}</div>
              ${s.notes ? `<div class="list-item-sub">${escapeHtml(s.notes)}</div>` : ''}
            </div>
          </div>
        </div>
      `).join('')}
      <button class="secondary" onclick="openAddSet()">+ Добавить подход</button>
    </main>
  `;
}

function viewProgress() {
  const names = allExerciseNames();
  if (names.length === 0) {
    return `
      <header class="header">
        <button class="icon-btn" onclick="goHome()">‹</button>
        <h1>Прогресс</h1>
        <div style="width:40px"></div>
      </header>
      <main class="content"><p class="muted">Нет данных</p></main>
    `;
  }
  const selected = state.progressExercise && names.includes(state.progressExercise)
    ? state.progressExercise : names[0];
  const points = progressPoints(selected);
  const sortedHistory = [...points].reverse();
  return `
    <header class="header">
      <button class="icon-btn" onclick="goHome()">‹</button>
      <h1>Прогресс</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <select class="select" onchange="state.progressExercise = this.value; render();">
        ${names.map(n => `<option ${n === selected ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
      </select>
      ${points.length < 2 ? '<p class="muted">Недостаточно данных для графика</p>' : renderChart(points)}
      <h2 class="section-title">История (макс. вес)</h2>
      ${sortedHistory.map(p => `
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title">${p.maxWeight} кг</div>
            <div class="list-item-sub">${formatDate(p.date)}</div>
          </div>
        </div>
      `).join('')}
    </main>
  `;
}

function progressPoints(name) {
  const pts = [];
  for (const t of state.trainings) {
    const ex = t.exercises.find(e => e.name === name);
    if (!ex) continue;
    const weights = ex.sets.map(s => s.weight || 0).filter(w => w > 0);
    if (!weights.length) continue;
    pts.push({ date: t.date, maxWeight: Math.max(...weights) });
  }
  return pts.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function renderChart(points) {
  const W = 320, H = 180, pad = 34;
  const xs = points.map(p => new Date(p.date + 'T12:00:00').getTime());
  const ys = points.map(p => p.maxWeight);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const px = x => pad + ((x - minX) / rangeX) * (W - 2 * pad);
  const py = y => H - pad - ((y - minY) / rangeY) * (H - 2 * pad);
  const d = points.map((p, i) => {
    const x = px(new Date(p.date + 'T12:00:00').getTime());
    const y = py(p.maxWeight);
    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
  }).join(' ');
  const dots = points.map(p =>
    `<circle cx="${px(new Date(p.date + 'T12:00:00').getTime())}" cy="${py(p.maxWeight)}" r="3.5" fill="#0a84ff"/>`
  ).join('');
  return `
    <svg viewBox="0 0 ${W} ${H}" class="chart">
      <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="#444"/>
      <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${H - pad}" stroke="#444"/>
      <path d="${d}" stroke="#0a84ff" stroke-width="2" fill="none"/>
      ${dots}
      <text x="${pad}" y="${pad - 8}" fill="#aaa" font-size="10">${maxY} кг</text>
      <text x="${pad}" y="${H - pad + 14}" fill="#aaa" font-size="10">${minY} кг</text>
    </svg>
  `;
}

// ============ NAV ============
function goHome() {
  state.view = 'home'; state.currentTrainingId = null; state.currentExerciseId = null; render();
}
function openAllTrainings() {
  state.view = 'all'; render();
}
function openTraining(id) {
  state.currentTrainingId = id; state.view = 'training'; render();
}
function openExercise(id) {
  state.currentExerciseId = id; state.view = 'exercise'; render();
}
function backToTraining() {
  state.view = 'training'; state.currentExerciseId = null; render();
}
function backToHomeOrAll() {
  state.currentTrainingId = null; state.currentExerciseId = null;
  state.view = 'home';
  render();
}
function showProgress() {
  state.view = 'progress'; render();
}

// ============ GESTURES (СВАЙПЫ) ============
let touchStartX = 0;
let touchStartY = 0;
let activeSwipeElement = null;
let isEdgeSwipe = false;
let isCalendarSwipe = false;
let suppressClickUntil = 0;
let calDrag = null; // активный драг месяца пальцем

// Смещения панелей считаются в пикселях от измеренной ширины вьюпорта.
// Раньше соседние панели позиционировались через calc(-100% + x): проценты
// и пиксели округляются независимо, на долях пикселя панели расходятся —
// при медленном драге это выглядит как дрожь и «разъезжание» панелей
function setCalPanels(x) {
  const cur = document.querySelector('.cal-current');
  const prev = document.querySelector('.cal-prev');
  const next = document.querySelector('.cal-next');
  const w = (cur && cur.parentElement.clientWidth) || 300;
  if (cur) cur.style.transform = `translateX(${x}px)`;
  if (prev) prev.style.transform = `translateX(${x - w}px)`;
  if (next) next.style.transform = `translateX(${x + w}px)`;
}

// Отпускание пальца: дотягиваем до соседнего месяца или откатываем
function endCalDrag() {
  const d = calDrag; calDrag = null;
  if (!d) return;
  const vp = document.getElementById('cal-viewport');
  if (vp) vp.classList.remove('cal-dragging');
  if (!d.engaged) return;
  suppressClickUntil = Date.now() + 400; // тап сразу после драга не открывает день
  const w = d.w || 300;
  let delta = 0;
  // Коммит: протянул дальше трети ширины ИЛИ сделал короткий резкий флик
  if (Math.abs(d.dx) > w * 0.3 || (Math.abs(d.dx) > 30 && Math.abs(d.v) > 0.5)) {
    delta = d.dx < 0 ? 1 : -1;
  }
  calFlip(d.dx, delta);
}

function calFlip(x, delta) {
  const cur = document.querySelector('.cal-current');
  if (!cur) {
    if (delta) { const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta); state.calendarDate = dd; }
    return;
  }
  const w = cur.parentElement.clientWidth || 300;
  const tr = 'transform .3s cubic-bezier(0.32, 0.72, 0, 1)';
  const prev = document.querySelector('.cal-prev');
  const next = document.querySelector('.cal-next');
  [cur, prev, next].forEach(p => { if (p) p.style.transition = tr; });
  if (delta === 0) { setCalPanels(0); return; } // откат на место — без блокировки драга
  calAnimating = true; // до конца анимации новые драги не берём
  const incoming = delta === 1 ? next : prev;
  const other = delta === 1 ? prev : next;
  cur.style.transform = `translateX(${delta === 1 ? -w : w}px)`;
  if (incoming) incoming.style.transform = 'translateX(0)';
  if (other) other.style.transform = delta === 1 ? 'translateX(-100%)' : 'translateX(100%)';
  setTimeout(() => {
    if (delta !== 0) {
      const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta);
      state.calendarDate = dd;
    }
    const card = document.getElementById('calendar-card');
    if (card) card.outerHTML = getHeatmap(); // чистая пересборка, прокрутка не сбрасывается
    calAnimating = false;
  }, 320);
}

function initGestures() {
  let dragStarted = false, dragBase = 0, canRepeat = false;
  document.addEventListener('touchstart', e => {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    
    isCalendarSwipe = !!e.target.closest('#calendar-card');
    // Во время анимации пролистывания новый драг не берём: на панелях
    // активны inline-переходы, драг с ними дёргается
    if (isCalendarSwipe && !activeSwipeElement && !calAnimating) {
      calDrag = { sx: touch.clientX, sy: touch.clientY, engaged: false, dx: 0, w: 0, lastDx: 0, lastT: performance.now(), v: 0, raf: 0 };
    } else {
      calDrag = null;
    }
    isEdgeSwipe = touch.clientX < 30;

    // Сброс драг-классов направления с прошлых перетаскиваний
    document.querySelectorAll('.swipe-container.drag-rep, .swipe-container.drag-del').forEach(c => {
      c.classList.remove('drag-rep'); c.classList.remove('drag-del');
    });

    activeSwipeElement = e.target.closest('.swipe-content');
    if (activeSwipeElement) {
      document.querySelectorAll('.swipe-content.swiped, .swipe-content.swiped-rep').forEach(el => {
        if (el !== activeSwipeElement) { el.classList.remove('swiped'); el.classList.remove('swiped-rep'); }
      });
      dragBase = activeSwipeElement.classList.contains('swiped') ? -80
               : activeSwipeElement.classList.contains('swiped-rep') ? 80 : 0;
      // Повторить есть только у строк тренировок: у упражнений и подходов
      // движение вправо остаётся с сопротивлением
      const cont = activeSwipeElement.closest('.swipe-container');
      canRepeat = !!(cont && cont.querySelector('.repeat-action'));
    }
  }, { passive: true });

  document.addEventListener('touchmove', e => {
    if (calDrag) {
      const touch = e.touches[0];
      const dx = touch.clientX - calDrag.sx;
      const dy = touch.clientY - calDrag.sy;
      // Включаем драг только при явном горизонтальном жесте —
      // вертикальный скролл по календарю остаётся скроллом страницы
      // e.cancelable=false значит: браузер уже забрал жест под вертикальный
      // скролл. Такой жест драгом не становимся — иначе страница едет
      // вверх-вниз одновременно со слайдом панелей (ощущение дрожи)
      if (!calDrag.engaged && e.cancelable && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        calDrag.engaged = true;
        const vp = document.getElementById('cal-viewport');
        if (vp) {
          calDrag.w = vp.clientWidth;
          vp.classList.add('cal-dragging');
          // гасим inline-переходы, оставшиеся от предыдущего пролистывания:
          // они сильнее класса .cal-dragging и заставляли панели догонять
          // палец с пружинным запаздыванием
          vp.querySelectorAll('.cal-panel').forEach(p => { p.style.transition = 'none'; });
        }
      }
      if (calDrag.engaged) {
        e.preventDefault();
        const w = calDrag.w || 300;
        let x = dx;
        if (x > w) x = w;
        if (x < -w) x = -w;
        calDrag.dx = x;
        const t = performance.now();
        if (t > calDrag.lastT) {
          calDrag.v = (x - calDrag.lastDx) / (t - calDrag.lastT); // скорость для флика
          calDrag.lastDx = x; calDrag.lastT = t;
        }
        // одна перерисовка на кадр: пачка touchmove за кадр не должна
        // перезаписывать стили несколько раз — на слабых устройствах это рывки
        if (!calDrag.raf) {
          calDrag.raf = requestAnimationFrame(() => {
            calDrag.raf = 0;
            if (calDrag) setCalPanels(calDrag.dx);
          });
        }
        return;
      }
      return;
    }
    if (!activeSwipeElement) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (!dragStarted) {
      // берём строку в перетаскивание только при явном горизонтальном жесте
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        dragStarted = true;
        activeSwipeElement.classList.add('dragging');
      }
    }
    if (dragStarted) {
      e.preventDefault();
      let x = dragBase + dx;
      if (x > 0) x = canRepeat ? (x > 80 ? 80 + (x - 80) * 0.3 : x) : x * 0.3; // вправо открывает «Повторить», иначе сопротивление
      if (x < -80) x = -80 + (x + 80) * 0.3;       // сопротивление дальше полного открытия
      activeSwipeElement.style.transform = `translateX(${x}px)`;
      // направление драга в реальном времени: заливка следует за пальцем
      const c = activeSwipeElement.closest('.swipe-container');
      if (c) {
        const wasRep = c.classList.contains('drag-rep');
        const wasDel = c.classList.contains('drag-del');
        c.classList.toggle('drag-rep', canRepeat && x > 40);
        c.classList.toggle('drag-del', x < -40);
        // короткий тик в момент, когда строка «встала» на зону действия
        if (!wasDel && x < -40) haptic(8);
        if (!wasRep && canRepeat && x > 40) haptic(8);
      }
    }
  }, { passive: false });

  document.addEventListener('touchend', e => {
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = Math.abs(touch.clientY - touchStartY);

    if (calDrag) {
      endCalDrag();
      isCalendarSwipe = false;
      return;
    }

    if (isEdgeSwipe && deltaX > 60 && deltaY < 60) {
      handleSwipeBack();
    }

    if (dragStarted && activeSwipeElement) {
      const el = activeSwipeElement;
      el.classList.remove('dragging');
      el.style.transform = '';
      // до подтверждения строка возвращается в закрытый вид: окно диалога
      // не должно висеть над строкой, «залитой» цветом действия
      const cont0 = el.closest('.swipe-container');
      if (cont0) { cont0.classList.remove('drag-rep'); cont0.classList.remove('drag-del'); }
      const totalX = dragBase + deltaX;
      suppressClickUntil = Date.now() + 400; // тап после перетаскивания не открывает строку
      const cont = el.closest('.swipe-container');
      const tid = cont ? cont.getAttribute('data-training-id') : null;
      // Дожатие дальше полного открытия (зона сопротивления) — действие
      // срабатывает само по отпусканию пальца, как в нативных списках iOS.
      // Вправо — «Повторить» сразу; влево — «Удалить» с подтверждением
      const eid = cont ? cont.getAttribute('data-exercise-id') : null;
      const sid = cont ? cont.getAttribute('data-set-id') : null;
      // вправо — «Повторить» только у тренировок; у упражнений и подходов
      // правый жест всегда возвращает строку на место
      if (tid && totalX > 110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); repeatTraining(tid, cont);
      } else if (tid && totalX < -110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); deleteTraining(tid, cont);
      } else if (eid && totalX < -110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); deleteExercise(eid, cont);
      } else if (sid && totalX < -110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); deleteSet(sid, cont);
      } else if (totalX < -40) { if (!el.classList.contains('swiped')) haptic(8); el.classList.add('swiped'); el.classList.remove('swiped-rep'); }
      else if (canRepeat && totalX > 40) { if (!el.classList.contains('swiped-rep')) haptic(8); el.classList.add('swiped-rep'); el.classList.remove('swiped'); }
      else { el.classList.remove('swiped'); el.classList.remove('swiped-rep'); }
    } else if (activeSwipeElement && deltaY < 60) {
      // быстрый флик без перетаскивания — прежнее пороговое поведение
      const total = dragBase + deltaX;
      if (total < -40) { if (!activeSwipeElement.classList.contains('swiped')) haptic(8); activeSwipeElement.classList.add('swiped'); activeSwipeElement.classList.remove('swiped-rep'); }
      else if (canRepeat && total > 40) { if (!activeSwipeElement.classList.contains('swiped-rep')) haptic(8); activeSwipeElement.classList.add('swiped-rep'); activeSwipeElement.classList.remove('swiped'); }
      else if (Math.abs(deltaX) > 40) { activeSwipeElement.classList.remove('swiped'); activeSwipeElement.classList.remove('swiped-rep'); }
    }

    isEdgeSwipe = false;
    activeSwipeElement = null;
    dragStarted = false;
  }, { passive: true });

  document.addEventListener('touchcancel', () => {
    if (activeSwipeElement) {
      activeSwipeElement.classList.remove('dragging');
      activeSwipeElement.style.transform = '';
      const c = activeSwipeElement.closest('.swipe-container');
      if (c) { c.classList.remove('drag-rep'); c.classList.remove('drag-del'); }
    }
    if (calDrag) endCalDrag();
  });
}

function handleSwipeBack() {
  // свайп с края сначала закрывает пропуск/сканер, потом модалки, потом экраны
  if (document.getElementById('gym-pass-scan-overlay') || document.getElementById('gym-pass-overlay')) {
    closeGymPassViews();
    return;
  }
  if (state.modal) {
    closeModal();
  } else if (state.view === 'exercise') {
    backToTraining();
  } else if (state.view === 'training') {
    backToHomeOrAll();
  } else if (state.view === 'progress' || state.view === 'all') {
    goHome();
  }
}

function handleListItemClick(ev, action, id) {
  if (Date.now() < suppressClickUntil) return;
  const content = ev.currentTarget;
  if (content.classList.contains('swiped') || content.classList.contains('swiped-rep')) {
    content.classList.remove('swiped');
    content.classList.remove('swiped-rep');
    return;
  }
  if (action === 'openTraining') openTraining(id);
  else if (action === 'openExercise') openExercise(id);
  else if (action === 'editSet') editSet(id);
}

// ============ WORKOUT PREVIEW (ИЗ КАЛЕНДАРЯ) ============
function openWorkoutPreview(id) {
  if (Date.now() < suppressClickUntil) return; // тап сразу после драга месяца — не клик по дню
  const t = state.trainings.find(x => x.id === id);
  if (!t) return;
  
  const exercisesList = t.exercises.map(e => `<li>${escapeHtml(e.name)} (${e.sets.length} подх.)</li>`).join('');

  const content = `
    <div onclick="closeModal(); openTraining('${t.id}');" style="cursor:pointer;">
      <h2>${escapeHtml(t.title)}</h2>
      <p class="muted">${formatDate(t.date)} ${t.bodyWeight ? `· Вес: ${t.bodyWeight} кг` : ''}</p>
      <div class="info-card" style="margin-top:16px;">
        <div class="info-row" style="display:block;">
          <ul style="margin:0; padding-left:20px; color:var(--fg);">
            ${exercisesList || '<li>Нет упражнений</li>'}
          </ul>
        </div>
      </div>
      <p style="text-align:center; color:var(--accent); margin-top:24px; font-weight:600;">Нажмите, чтобы открыть полностью ›</p>
    </div>
  `;
  openModal(content);
}

// ============ MODAL ============
function renderModal() {
  let el = $('#modal-root');
  if (!el) { el = document.createElement('div'); el.id = 'modal-root'; document.body.appendChild(el); }
  if (!state.modal) {
    // Закрытие: шторка уезжает вниз по CSS-переходу (0.45s), DOM чистим после анимации
    if (el.classList.contains('open')) {
      el.classList.remove('open');
      clearTimeout(el._closeTimer);
      el._closeTimer = setTimeout(() => { el.innerHTML = ''; }, 470);
    } else {
      el.innerHTML = '';
    }
    return;
  }
  clearTimeout(el._closeTimer); // открытие поверх закрывающегося — отменяем очистку
  el.innerHTML = `<div class="modal-backdrop" onclick="closeModal()"></div><div class="modal-sheet">${state.modal}</div>`;
  // Принудительный reflow: заставляем браузер отрисовать стартовое состояние
  // (шторка за экраном, фон прозрачный), иначе переход с классом .open
  // не сработает и окно появится мгновенно
  void el.offsetHeight;
  el.classList.add('open');
}
function openModal(content) { state.modal = content; renderModal(); }
function closeModal() { state.modal = null; renderModal(); }

// Название из выбранных групп: канонический порядок из MUSCLE_GROUPS,
// соединение через " - " — тот же формат, по которому парсится выбор упражнений.
// Чип «Другое» — особый режим, название тренировки — просто «Другое»
function titleFromGroups(names) {
  const sel = names.map(s => String(s).trim());
  if (sel.includes(OTHER_CHIP)) return OTHER_CHIP;
  const set = new Set(sel);
  return MUSCLE_GROUPS.filter(g => set.has(g)).join(' - ');
}

function getSelectedChips() {
  return [...document.querySelectorAll('#muscle-chips .muscle-chip.selected')].map(b => b.textContent.trim());
}

function openAddTraining() {
  const today = new Date().toISOString().slice(0, 10);
  const chips = MUSCLE_GROUPS.filter(g => g !== 'Кардио').map(g =>
    `<button type="button" class="muscle-chip" onclick="toggleMuscleChip(this)">${escapeHtml(g)}</button>`
  ).join('') +
    `<button type="button" class="muscle-chip chip-wide" onclick="toggleMuscleChip(this)">${escapeHtml(OTHER_CHIP)}</button>`;
  openModal(`
    <h2 id="modal-title-live">Новая тренировка</h2>
    <form onsubmit="handleAddTraining(event)">
      <label>Группы мышц</label>
      <div class="muscle-chips" id="muscle-chips">${chips}</div>
      <div class="meta-fields">
        <div class="meta-field">
          <label>Дата</label>
          <input name="date" type="date" value="${today}" required>
        </div>
        <div class="meta-field">
          <label>Вес (кг)</label>
          <input name="bodyWeight" type="number" step="0.1" inputmode="decimal" placeholder="кг">
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Создать</button>
      </div>
    </form>
  `);
}

// «Другое» взаимоисключается с группами: выбор групп снимает его,
// выбор «Другое» снимает все группы
function toggleMuscleChip(btn) {
  const name = btn.textContent.trim();
  const all = [...document.querySelectorAll('#muscle-chips .muscle-chip')];
  if (name === OTHER_CHIP) {
    const wasSelected = btn.classList.contains('selected');
    all.forEach(b => b.classList.remove('selected'));
    if (!wasSelected) btn.classList.add('selected');
  } else {
    btn.classList.toggle('selected');
    all.forEach(b => { if (b.textContent.trim() === OTHER_CHIP) b.classList.remove('selected'); });
  }
  updateTrainingTitlePreview();
}

// Живой предпросмотр названия: видно, что запишется в тренировку, ещё до «Создать»
function updateTrainingTitlePreview() {
  // Живое название — прямо в заголовке модалки: пока ничего не выбрано,
  // там «Новая тренировка», при выборе групп — собираемое название
  const h = document.getElementById('modal-title-live');
  if (!h) return;
  const title = titleFromGroups(getSelectedChips());
  h.textContent = title || 'Новая тренировка';
}

function handleAddTraining(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const title = titleFromGroups(getSelectedChips());
  if (!title) { alert('Выбери хотя бы одну группу мышц'); return; }

  const newTraining = {
    id: uid(), title: title, date: fd.get('date'),
    bodyWeight: parseFloat(fd.get('bodyWeight')) || null, exercises: []
  };

  state.trainings.push(newTraining);
  persist(); closeModal();

  state.currentTrainingId = newTraining.id;
  state.view = 'training'; render();
  setTimeout(() => openAddExercise(), 300);
}

function deleteTraining(id, el) {
  closeSwipeRow(el); // плашка сразу отъезжает, диалог не держит её открытой
  showConfirm('Удалить тренировку?', { danger: true }).then(ok => {
    if (!ok) return;
    haptic(20);
    animateRemove(el, () => {
      state.tombstones = state.tombstones || [];
      if (!state.tombstones.includes(id)) state.tombstones.push(id);
      state.trainings = state.trainings.filter(t => t.id !== id);
      persist();
      if (state.trainings.length === 0 || state.currentTrainingId === id) goHome();
      else render();
    });
  });
}
// Повтор тренировки: копия с тем же названием и тем же набором упражнений
// (в том же порядке), но подходы пустые — заполняются заново. Дата — сегодня
function repeatTraining(id, el) {
  closeSwipeRow(el);
  showConfirm('Повторить тренировку?').then(ok => {
    if (!ok) return;
    haptic(15);
    const srcTraining = state.trainings.find(t => t.id === id);
  if (!srcTraining) return;
  const copy = {
    id: uid(),
    title: srcTraining.title,
    date: new Date().toISOString().slice(0, 10),
    bodyWeight: null,
    exercises: srcTraining.exercises.map(e => ({ id: uid(), name: e.name, sets: [] }))
  };
  state.trainings.push(copy);
  persist();
    state.currentTrainingId = copy.id;
    state.view = 'training';
    render();
  });
}
function updateTrainingDate(id, v) { const t = state.trainings.find(t => t.id === id); if (t) { t.date = v; persist(); render(); } }
function updateTrainingWeight(id, v) { const t = state.trainings.find(t => t.id === id); if (t) { t.bodyWeight = parseFloat(v) || null; persist(); render(); } }
function updateTrainingTitle(id, v) {
  const t = state.trainings.find(x => x.id === id);
  const formatted = formatTitle(v);
  if (t && formatted) { t.title = formatted; persist(); render(); }
}

// Свои упражнения, добавленные вручную в тренировках. Известными считаются
// упражнения из групп словаря плюс универсальные (Кардио).
// В режиме «Другое» известным считается всё, что встречалось в любых тренировках
function getCustomExercisesForTitle(title) {
  const t = formatTitle(title);
  const isOther = t === OTHER_CHIP;
  const parts = isOther ? [...MUSCLE_GROUPS] : t.split(' - ');
  const known = new Set();
  for (const part of parts) {
    const list = exercisesByGroup[part.trim()];
    if (list) for (const n of list) known.add(n);
  }
  for (const list of Object.values(universalExercises)) {
    for (const n of list) known.add(n);
  }
  const current = new Set(getCurrentTraining().exercises.map(e => e.name));
  const custom = new Set();
  const source = isOther ? state.trainings : state.trainings.filter(tr => formatTitle(tr.title) === t);
  for (const tr of source) {
    for (const ex of tr.exercises) {
      if (!known.has(ex.name) && !current.has(ex.name)) custom.add(ex.name);
    }
  }
  return [...custom].sort();
}

// Список имён упражнений текущего окна добавления —
// строки-кнопки обращаются к нему по индексу, чтобы не подставлять
// названия прямо в атрибуты onclick
let exPickerNames = [];
// Аккордеон категорий в мультигрупповых тренировках:
// открыта не более чем одна секция за раз
function toggleExAccordion(header) {
  if (exPreviewOpen) return; // долгий тап по строке не должен сворачивать секцию
  const acc = header.closest('.ex-acc');
  if (!acc) return;
  const body = acc.querySelector('.ex-acc-body');
  const wasOpen = acc.classList.contains('open');
  // Сворачиваем прочие открытые секции — в каждый момент открыта одна
  const picker = header.closest('.ex-picker');
  if (picker) {
    picker.querySelectorAll('.ex-acc.open').forEach(other => {
      if (other === acc) return;
      other.classList.remove('open');
      const ob = other.querySelector('.ex-acc-body');
      if (ob) ob.style.maxHeight = '0px';
    });
  }
  if (wasOpen) {
    acc.classList.remove('open');
    body.style.maxHeight = '0px';
  } else {
    acc.classList.add('open');
    body.style.maxHeight = body.scrollHeight + 'px';
    // Доскролл к открытой секции после завершения анимации
    setTimeout(() => acc.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 330);
  }
}

function buildExGroupRows(label, names, currentExNames) {
  const available = names.filter(n => !currentExNames.includes(n));
  if (!available.length) return '';
  let html = `<div class="ex-group-title">${escapeHtml(label)}</div>`;
  for (const n of available) {
    const idx = exPickerNames.push(n) - 1;
    const hint = exerciseMedia[n] ? '<span class="ex-option-hint">ⓘ</span>' : '';
    html += `<div class="ex-option" oncontextmenu="return false"
      ontouchstart="startExPreview(event, this, ${idx})" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
      onmousedown="startExPreview(event, this, ${idx})" onmouseup="endExPreview()" onmouseleave="endExPreview()"
      onclick="exOptionClick(${idx})"><span>${escapeHtml(n)}</span>${hint}</div>`;
  }
  return html;
}

function openAddExercise() {
  const t = getCurrentTraining();
  const currentExNames = t.exercises.map(e => e.name);
  exPickerNames = [];
  exPreviewOpen = false;
  let recommendedRowsHTML = '';

  const customExercises = getCustomExercisesForTitle(t.title);

  // В режиме «Другое» показываются секции всех групп — известные упражнения целиком
  const titleGroups = t.title === OTHER_CHIP ? [...MUSCLE_GROUPS] : t.title.split(' - ');
  // Две и более групп — категории показываются свёрнутыми (аккордеон):
  // тап по категории раскрывает её, остальные остаются свёрнутыми
  const isMulti = titleGroups.length > 1;
  // Все секции рендерятся аккордеоном. В одиночной группе первая непустая
  // секция сразу раскрыта (класс open) — та же панель, просто развёрнутая
  // Секции пикера: сначала группы из названия в каноническом порядке
  // MUSCLE_GROUPS, затем Кардио — всегда в конце списка, после неё — «Свои».
  // Кардио живёт в universalExercises, поэтому из цикла групп она исключена
  // и добавляется один раз перед «Своими».
  const sectionDefs = [];
  const isOther = t.title === OTHER_CHIP;
  for (const raw of MUSCLE_GROUPS) {
    const g = raw.trim();
    const inTitle = titleGroups.some(x => x.trim() === g);
    if (!inTitle && !isOther) continue;
    if (exercisesByGroup[g]) sectionDefs.push([g, exercisesByGroup[g]]);
  }
  for (const [g, exercises] of Object.entries(universalExercises)) {
    sectionDefs.push([g, exercises]);
  }
  if (customExercises.length) sectionDefs.push(['Свои', customExercises]);
  let firstAvailableLabel = '';
  for (const [label, names] of sectionDefs) {
    if (names.some(n => !currentExNames.includes(n))) { firstAvailableLabel = label; break; }
  }
  for (const [label, names] of sectionDefs) {
    recommendedRowsHTML += buildExAccordion(label, names, currentExNames, !isMulti && label === firstAvailableLabel);
  }

  const allNames = allExerciseNames().filter(n => !currentExNames.includes(n));
  openModal(`
    <h2>Добавить упражнение</h2>
    ${recommendedRowsHTML ? `
      <div class="ex-group-title">Рекомендованные для «${escapeHtml(t.title)}»</div>
      <div class="ex-picker">${recommendedRowsHTML}</div>
      <p class="ex-picker-hint">Тап по категории — свернуть/развернуть · тап — добавить · долгий тап — как делать</p>
    ` : ''}
    <form onsubmit="handleAddExercise(event)">
      <label>Введите вручную:</label>
      <input name="name" required placeholder="Название упражнения" list="ex-sugg">
      <datalist id="ex-sugg">${allNames.map(n => `<option>${escapeHtml(n)}</option>`).join('')}</datalist>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Добавить вручную</button>
      </div>
    </form>
  `);
  // Авто-раскрытие: выставляем высоту тела открытой секции после вставки в DOM
  requestAnimationFrame(() => {
    const picker = document.querySelector('.ex-picker');
    if (!picker) return;
    picker.querySelectorAll('.ex-acc.open .ex-acc-body').forEach(body => {
      body.style.maxHeight = body.scrollHeight + 'px';
    });
  });
  // Автофокус на поле ввода только если список рекомендованных пуст,
  // иначе клавиатура закроет собой список упражнений
  if (!recommendedRowsHTML) setTimeout(() => $('input[name=name]')?.focus(), 100);
  // Пока пользователь листает и выбирает — все гифки тихо качаются в фон.
  // exImgPreload дедуплицирует: повторные вызовы ничего не перекачивают
  preloadAllExImages();
}

// Фоновая предзагрузка всех гифок из exerciseMedia: очередь с тремя
// параллельными загрузками, чтобы не душить сеть и не мешать рендеру списка.
// Разовая нагрузка за сессию: exImgPreload не даст качать файлы повторно
function preloadAllExImages() {
  const names = Object.keys(exerciseMedia);
  let i = 0;
  const worker = () => {
    if (i >= names.length) return;
    preloadExImage(names[i++]).then(worker);
  };
  worker(); worker(); worker();
}

// ============ ПРЕВЬЮ УПРАЖНЕНИЯ (долгий тап) ============
// Превью — отдельный полноэкранный оверлей поверх всего,
// добавляется в document.body: на него не влияет прокрутка
// и перерисовка окна добавления упражнения.
let exPressTimer = null;
let exPreviewOpen = false;

function cancelExPress() { if (exPressTimer) { clearTimeout(exPressTimer); exPressTimer = null; } }

// Гифки предзагружаются в момент начала долгого тапа: пока палец держится,
// файл уже качается, поэтому к открытию превью анимация готова
// и появляется вместе с текстом, а не после него
const exImgPreload = new Map();
function preloadExImage(name) {
  const media = exerciseMedia[name];
  if (!media) return Promise.resolve(null);
  let p = exImgPreload.get(name);
  if (!p) {
    p = new Promise(resolve => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = 'assets/exercises/' + media.img + '.gif';
    });
    exImgPreload.set(name, p);
  }
  return p;
}

// Точка начала касания: если палец сдвинулся дальше порога — это скролл,
// а не зажатие, и таймер превью отменяется
let exPressX = 0, exPressY = 0;

// Секция аккордеона: заголовок-категория со счётчиком и свёрнутый список.
// Индексы exPickerNames назначаются при построении — сворачивание через CSS
// на них не влияет, долгий тап и тап по строкам работают как раньше
function buildExAccordion(label, names, currentExNames, isOpen = false) {
  const available = names.filter(n => !currentExNames.includes(n));
  if (!available.length) return '';
  let rows = '';
  for (const n of available) {
    const idx = exPickerNames.push(n) - 1;
    const hint = exerciseMedia[n] ? '<span class="ex-option-hint">ⓘ</span>' : '';
    rows += `<div class="ex-option" oncontextmenu="return false"
      ontouchstart="startExPreview(event, this, ${idx})" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
      onmousedown="startExPreview(event, this, ${idx})" onmouseup="endExPreview()" onmouseleave="endExPreview()"
      onclick="exOptionClick(${idx})"><span>${escapeHtml(n)}</span>${hint}</div>`;
  }
  return `
    <div class="ex-acc${isOpen ? ' open' : ''}">
      <div class="ex-acc-header" onclick="toggleExAccordion(this)">
        <span class="ex-acc-name">${escapeHtml(label)}</span>
        <span class="ex-acc-count">${available.length}</span>
        <span class="ex-acc-chevron">›</span>
      </div>
      <div class="ex-acc-body">${rows}</div>
    </div>`;
}

function startExPreview(ev, row, idx) {
  cancelExPress();
  const name = exPickerNames[idx];
  preloadExImage(name);
  const t = ev.touches ? ev.touches[0] : ev;
  exPressX = t.clientX; exPressY = t.clientY;
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    showExPreview(name);
  }, 500);
}
function moveExPreview(ev) {
  if (!exPressTimer) return; // превью уже открыто или жест закончен — не мешаем
  const t = ev.touches ? ev.touches[0] : ev;
  if (Math.abs(t.clientX - exPressX) > 10 || Math.abs(t.clientY - exPressY) > 10) cancelExPress();
}
function endExPreview() { cancelExPress(); }

function exOptionClick(idx) {
  // Клик, пришедший сразу после отпускания долгого тапа,
  // не должен добавлять упражнение — превью уже открыто
  if (exPreviewOpen) return;
  quickAddExercise(exPickerNames[idx]);
}

function closeExPreview() {
  const ov = document.getElementById('ex-preview-overlay');
  if (ov) ov.remove();
  exPreviewOpen = false;
}

function showExPreview(name) {
  closeExPreview();
  exPreviewOpen = true;
  haptic(12); // короткий тик, как у iOS-поповера

  const addIdx = exPickerNames.indexOf(name);

  // Карточка открывается мгновенно, без ожидания сети: пока гифка качается,
  // пользователь уже читает описание. Анимация доезжает следом и
  // плавно проявляется в уже открытой карточке
  const ov = document.createElement('div');
  ov.id = 'ex-preview-overlay';
  ov.innerHTML = `
    <div class="ex-preview-card">
      <div class="ex-preview-head">
        <div class="ex-preview-title">${escapeHtml(name)}</div>
        <button class="ex-preview-close" onclick="closeExPreview()">\u2715</button>
      </div>
      ${exerciseDescHtml(name)}
      <div class="ex-preview-actions">
        <button class="ex-preview-add" onclick="quickAddExercise(exPickerNames[${addIdx}])">Добавить</button>
        <button class="ex-preview-cancel" onclick="closeExPreview()">Закрыть</button>
      </div>
    </div>`;
  document.body.appendChild(ov);

  // Гифка вставляется, когда готова. decode() дожидается отрисовки первого
  // кадра: без него в карточку успевает попасть «пустой» или растянутый кадр
  preloadExImage(name).then(im => {
    if (!im || !exPreviewOpen) return; // превью закрыли, пока грузилась гифка
    im.decode().then(() => {
      const ovNow = document.getElementById('ex-preview-overlay');
      if (!exPreviewOpen || !ovNow) return;
      insertExImg(ovNow, im);
    }).catch(() => {});
  });
}

// Вставка гифки в открытую карточку: измеряется её фактическая внутренняя
// ширина, картинка вписывается точно — какие бы размеры карточки ни были
// заданы в стилях. Повторная вставка исключена проверкой .ex-preview-img-wrap
function insertExImg(ov, img) {
  if (ov.querySelector('.ex-preview-img-wrap')) return;
  const cardEl = ov.querySelector('.ex-preview-card');
  if (!cardEl) return;
  // Внутренняя ширина = clientWidth минус паддинги 16×2 и рамка 1×2
  // (box-sizing: border-box включает их в clientWidth)
  const innerW = Math.max(120, cardEl.clientWidth - 34);
  const maxH = Math.max(180, Math.round(window.innerHeight * 0.5));
  let w = innerW;
  let h = Math.round(w * img.naturalHeight / img.naturalWidth);
  if (h > maxH) { h = maxH; w = Math.round(h * img.naturalWidth / img.naturalHeight); }
  const wrap = document.createElement('div');
  wrap.className = 'ex-preview-img-wrap';
  wrap.style.width = w + 'px';
  wrap.style.height = h + 'px';
  img.className = 'ex-preview-img';
  img.alt = '';
  img.setAttribute('width', w);
  img.setAttribute('height', h);
  wrap.appendChild(img);
  ov.querySelector('.ex-preview-head').after(wrap);
}

function quickAddExercise(name) {
  const newExercise = { id: uid(), name: name, sets: [] };
  getCurrentTraining().exercises.push(newExercise);
  persist(); closeExPreview(); closeModal(); 
  state.currentExerciseId = newExercise.id; state.view = 'exercise'; render();
  setTimeout(() => openAddSet(), 300);
}
function handleAddExercise(ev) {
  ev.preventDefault(); const fd = new FormData(ev.target); const name = fd.get('name').trim(); if (!name) return;
  quickAddExercise(name);
}
function deleteExercise(id, el) {
  closeSwipeRow(el);
  showConfirm('Удалить упражнение?', { danger: true }).then(ok => {
    if (!ok) return;
    haptic(20);
    animateRemove(el, () => {
      const t = getCurrentTraining(); if (t) t.exercises = t.exercises.filter(e => e.id !== id);
      persist(); backToTraining();
    });
  });
}

function getLastSetOfCurrentExercise() {
  const e = getCurrentExercise();
  return e && e.sets.length ? e.sets[e.sets.length - 1] : null;
}

function openAddSet(existing) {
  const e = getCurrentExercise();
  const t = getCurrentTraining();
  const prev = getPreviousSetsForExercise(e.name, t.id);
  const s = existing || {};
  const isRunning = e.name === 'Бег';
  const firstPrev = prev && prev.sets.length ? prev.sets[0] : null;
  const lastSet = existing ? null : getLastSetOfCurrentExercise();
  const base = existing || lastSet || firstPrev || {};
  const weightVal = base.weight != null ? base.weight : '';
  const repsVal = base.reps != null ? base.reps : '';
  const distanceVal = base.distance != null ? base.distance : '';
  openModal(`
    <h2>${existing ? 'Изменить подход' : 'Новый подход'}</h2>
    ${prev ? `<p class="muted">Прошлый раз (${formatShortDate(prev.date)}): ${prev.sets.map(setText).join(', ')}</p>` : ''}
    <form onsubmit="handleSet(event, '${existing ? existing.id : ''}')">
      ${isRunning ? `
        <label>Дистанция (м)</label>
        <input name="distance" type="number" step="50" inputmode="numeric" value="${distanceVal}">
      ` : `
        <label>Вес (кг)</label>
        <input name="weight" type="number" step="0.25" inputmode="decimal" value="${weightVal}">
        <div style="display:flex; gap:6px; margin:10px 0 14px;">
          <button type="button" onclick="bump(this,1.25)" style="flex:1; padding:8px 0; border:none; border-radius:8px; background:var(--bg-3); color:var(--fg); font-size:13px;">+1,25</button>
          <button type="button" onclick="bump(this,2.5)" style="flex:1; padding:8px 0; border:none; border-radius:8px; background:var(--bg-3); color:var(--fg); font-size:13px;">+2,5</button>
          <button type="button" onclick="bump(this,5)" style="flex:1; padding:8px 0; border:none; border-radius:8px; background:var(--bg-3); color:var(--fg); font-size:13px;">+5</button>
        </div>
        <label>Повторения</label>
        <input name="reps" type="number" inputmode="numeric" value="${repsVal}">
      `}
      <label>Заметка</label>
      <input name="notes" type="text" value="${escapeHtml(s.notes || '')}" placeholder="необязательно">
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Сохранить</button>
      </div>
    </form>
  `);
  setTimeout(() => $(isRunning ? 'input[name=distance]' : 'input[name=weight]')?.focus(), 100);
}

function bump(btn, delta) {
  const input = btn.closest('form').querySelector('input[name=weight]');
  if (!input) return;
  const v = parseFloat(input.value) || 0;
  input.value = Math.round((v + delta) * 100) / 100;
}

function handleSet(ev, editId) {
  ev.preventDefault(); const fd = new FormData(ev.target); const e = getCurrentExercise();
  const data = { weight: parseFloat(fd.get('weight')) || null, reps: parseInt(fd.get('reps')) || null, distance: parseFloat(fd.get('distance')) || null, notes: fd.get('notes').trim() || null };
  if (editId) Object.assign(e.sets.find(s => s.id === editId), data);
  else { e.sets.push({ id: uid(), ...data }); startTimer(180); }
  persist(); closeModal(); render();
}
function editSet(id) { const e = getCurrentExercise(); const s = e.sets.find(x => x.id === id); if (s) openAddSet(s); }
function deleteSet(id, el) {
  closeSwipeRow(el);
  showConfirm('Удалить подход?', { danger: true }).then(ok => {
    if (!ok) return;
    haptic(20);
    animateRemove(el, () => {
      const e = getCurrentExercise();
      if (e) e.sets = e.sets.filter(s => s.id !== id);
      persist(); render();
    });
  });
}

// ============ ТАЙМЕР (от дедлайна, переживает блокировку и перезагрузку) ============
const TIMER_KEY = 'skfit_timer_v1';

function saveTimerState() {
  try {
    if (state.timer.deadline) {
      localStorage.setItem(TIMER_KEY, JSON.stringify({ deadline: state.timer.deadline, total: state.timer.total }));
    } else {
      localStorage.removeItem(TIMER_KEY);
    }
  } catch (e) {}
}

function getTimerRemaining() {
  if (!state.timer.deadline) return 0;
  return Math.max(0, Math.ceil((state.timer.deadline - Date.now()) / 1000));
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(); osc.connect(ctx.destination); osc.frequency.value = 880; osc.start(); osc.stop(ctx.currentTime + 0.3);
  } catch (_) {}
}

function startTimer(seconds) {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer = { deadline: Date.now() + seconds * 1000, total: seconds, intervalId: null };
  saveTimerState();
  startTimerTicker();
  renderTimer();
}

function startTimerTicker() {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer.intervalId = setInterval(() => {
    if (getTimerRemaining() <= 0) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
      playBeep();
      haptic([120, 80, 120]); // тройной тик: отдых закончен
      renderTimer();
    } else {
      renderTimer();
    }
  }, 1000);
}

function stopTimer() {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer = { deadline: null, total: 0, intervalId: null };
  saveTimerState();
  renderTimer();
}

function restoreTimer() {
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return;
    const t = JSON.parse(raw);
    if (t.deadline && t.deadline > Date.now()) {
      state.timer = { deadline: t.deadline, total: t.total, intervalId: null };
      startTimerTicker();
      renderTimer();
    } else {
      localStorage.removeItem(TIMER_KEY);
    }
  } catch (e) {}
}

function renderTimer() {
  let el = $('#timer-overlay'); if (!el) { el = document.createElement('div'); el.id = 'timer-overlay'; document.body.appendChild(el); }
  if (!state.timer.deadline) { el.innerHTML = ''; el.classList.remove('open'); return; }
  const remaining = getTimerRemaining();
  let displayText = ''; let ovalClass = 'timer-oval';
  if (remaining > 0) {
    const m = Math.floor(remaining / 60); const s = remaining % 60;
    displayText = `${m}:${String(s).padStart(2,'0')}`;
  } else { displayText = 'Работаем'; ovalClass += ' done'; }
  el.innerHTML = `<div class="${ovalClass}">${displayText}</div><button class="timer-btn-main" onclick="nextSetFromTimer()">Следующий подход</button><button class="timer-btn-secondary" onclick="stopTimer()">Пропустить отдых</button>`;
  el.classList.add('open');
}
function nextSetFromTimer() { stopTimer(); openAddSet(); }

// ============ ПРОПУСК В СПОРТЗАЛ ============
// Штрихкод клубной карточки сканируется камерой один раз и хранится
// на устройстве: при входе в зал достаточно открыть кнопку и показать код
// с экрана сканеру на входе. Код привязан к аккаунту и синхронизируется
// через облако вместе с тренировками, поэтому доступен на всех устройствах.
// Распознавание и отрисовка кода — собственные: без внешних библиотек,
// работают офлайн и не зависят от доступности CDN
const GYM_PASS_KEY = 'skfit_gym_pass';
let gymPassStream = null;
let gymPassScanStop = false;
let gymTorchOn = false;
let profAvgBand = new Array(6).fill(null); // усреднение профиля по кадрам: шум оседает, полосы остаются

function gymPassKey() { return currentUser ? `skfit_gym_pass_${currentUser.id}` : GYM_PASS_KEY; }
function getGymPass() {
  try {
    let v = localStorage.getItem(gymPassKey()) || '';
    if (!v && currentUser && localStorage.getItem(GYM_PASS_KEY)) {
      v = localStorage.getItem(GYM_PASS_KEY);
      localStorage.setItem(gymPassKey(), v);
      localStorage.removeItem(GYM_PASS_KEY);
    }
    return v;
  } catch (e) { return ''; }
}
function saveGymPass(v) {
  try {
    localStorage.setItem(gymPassKey(), v);
    if (currentUser) localStorage.removeItem(GYM_PASS_KEY);
  } catch (e) {}
}

function openGymPass() {
  const code = getGymPass();
  if (code) showGymPass(code);
  else startGymPassScan();
}

function closeGymPassViews() {
  stopGymPassScan();
  const p = document.getElementById('gym-pass-overlay');
  if (p) p.remove();
}

function gymScanStatus(text) {
  const el = document.getElementById('gym-scan-status');
  if (el) el.textContent = text;
}

function finishGymScan(value) {
  if (gymPassScanStop) return;
  gymPassScanStop = true;
  if (value) { saveGymPass(value); persist(); showGymPass(value); }
  else stopGymPassScan();
}

// Отрисовка штрихкода EAN-13 без внешних библиотек: модульная строка
// строится из тех же таблиц, что использует распознаватель, поэтому
// код на экране совпадает с форматом сканера в зале. Работает офлайн
function renderEAN13(canvasEl, code) {
  if (!/^\d{13}$/.test(code)) return false;
  const PARITY = EAN_PARITY[+code[0]];
  if (PARITY === undefined) return false;
  let bits = '101'; // левый защитный
  for (let d = 0; d < 6; d++) {
    bits += PARITY[d] === 'L' ? EAN_L[+code[1 + d]] : EAN_G[+code[1 + d]];
  }
  bits += '01010'; // центральный защитный
  for (let d = 0; d < 6; d++) bits += EAN_R[+code[7 + d]];
  bits += '101';   // правый защитный
  if (bits.length !== 95) return false;

  const QUIET = 11; // свободные поля слева и справа, в модулях
  const modules = 95 + QUIET * 2;
  const box = canvasEl.parentElement || document.body;
  const avail = Math.max(220, (box.clientWidth || 320) - 4);
  const m = Math.max(2, Math.floor(avail / modules));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const W = modules * m;
  const barH = 110, guardExt = 8, padTop = 6, digitsH = 26;
  const H = padTop + barH + guardExt + digitsH;
  canvasEl.width = Math.round(W * dpr);
  canvasEl.height = Math.round(H * dpr);
  canvasEl.style.width = W + 'px';
  canvasEl.style.height = H + 'px';
  const ctx = canvasEl.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#000';
  // Полосы: защитные длиннее обычных — так требует стандарт EAN-13
  for (let i = 0; i < 95; i++) {
    if (bits[i] !== '1') continue;
    const x = (QUIET + i) * m;
    const inGuard = i < 3 || (i >= 45 && i < 50) || i >= 92;
    ctx.fillRect(x, padTop, m, barH + (inGuard ? guardExt : 0));
  }
  // Человекочитаемый номер: первая цифра в левом поле, группы по 6 под полосами
  ctx.font = '16px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const digitY = padTop + barH + guardExt + 2;
  ctx.fillText(code[0], (QUIET * m) / 2, digitY);
  ctx.fillText(code.slice(1, 7), (QUIET + 3 + 21) * m, digitY);
  ctx.fillText(code.slice(7), (QUIET + 50 + 21) * m, digitY);
  return true;
}

function showGymPass(code) {
  stopGymPassScan();
  let ov = document.getElementById('gym-pass-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'gym-pass-overlay';
    document.body.appendChild(ov);
  }
  ov.innerHTML = `
    <div class="gym-pass-card">
      <div class="gym-pass-title">Пропуск в спортзал</div>
      <div class="gym-pass-barcode-box"><canvas id="gym-pass-barcode"></canvas></div>
      <p class="gym-pass-hint">Покажи штрихкод сканеру на входе — прибавь яркость экрана</p>
      <div class="gym-pass-actions" style="display:flex; flex-direction:row; gap:10px; margin-top:14px;">
        <button class="gym-pass-btn gym-pass-btn-dark" onclick="resetGymPass()" style="flex:1 1 0; margin:0; padding:14px 10px; height:50px; box-sizing:border-box; border:none; line-height:1.2;">Сбросить</button>
        <button class="gym-pass-btn" onclick="closeGymPassViews()" style="flex:1 1 0; margin:0; padding:14px 10px; height:50px; box-sizing:border-box; background:#0a84ff; color:#fff; border:none; line-height:1.2;">Закрыть</button>
      </div>


    </div>`;
  // Номер рисуется собственным генератором EAN-13 — офлайн, без CDN.
  // Не-13-значный код полосами показать нельзя честно: показываем текстом
  const canvas = document.getElementById('gym-pass-barcode');
  if (!canvas || !renderEAN13(canvas, code)) {
    const box = ov.querySelector('.gym-pass-barcode-box');
    if (box) box.innerHTML = '<div class="gym-pass-code-fallback">' + escapeHtml(code) + '</div>';
  }
}

function resetGymPass() {
  showConfirm('Сбросить сохранённый штрихкод?', { danger: true }).then(ok => {
    if (!ok) return;
    saveGymPass('');
    persist();
    closeGymPassViews();
    startGymPassScan();
  });
}

// Центральная зона прицела: 90% ширины и 45% высоты кадра. Без зума.
function drawVideoZone(video, ctx) {
  const W = video.videoWidth, H = video.videoHeight;
  const w = Math.round(W * 0.9), h = Math.round(H * 0.45);
  ctx.canvas.width = w; ctx.canvas.height = h;
  ctx.drawImage(video, Math.round((W - w) / 2), Math.round((H - h) / 2), w, h, 0, 0, w, h);
  return ctx.canvas;
}

function rotateCanvas90(srcCanvas, dstCtx) {
  const w = srcCanvas.width, h = srcCanvas.height;
  dstCtx.canvas.width = h; dstCtx.canvas.height = w;
  dstCtx.save();
  dstCtx.translate(h / 2, w / 2);
  dstCtx.rotate(Math.PI / 2);
  dstCtx.drawImage(srcCanvas, -w / 2, -h / 2);
  dstCtx.restore();
  return dstCtx.canvas;
}

function rotateCanvasAngle(srcCanvas, deg) {
  const rad = deg * Math.PI / 180;
  const w = srcCanvas.width, h = srcCanvas.height;
  const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
  const c = document.createElement('canvas');
  c.width = Math.round(w * cos + h * sin);
  c.height = Math.round(w * sin + h * cos);
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.translate(c.width / 2, c.height / 2);
  cx.rotate(rad);
  cx.drawImage(srcCanvas, -w / 2, -h / 2);
  return c;
}

// ============ СОБСТВЕННЫЙ РАСПОЗНАВАТЕЛЬ EAN-13 ============
// Читает полосы напрямую из пикселей: строит прогоны чёрное/белое,
// подбирает ширину модуля и расшифровывает битовую строку по таблицам
// EAN-13. Номер принимается только при сходстве служебных
// последовательностей И контрольной суммы
const EAN_L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const EAN_G = ['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
const EAN_R = ['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'];
const EAN_PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];

function parseEAN13(s) {
  if (s.length !== 95) return null;
  if (s.slice(0, 3) !== '101' || s.slice(45, 50) !== '01010' || s.slice(92, 95) !== '101') return null;
  const par = [];
  const left = [];
  for (let d = 0; d < 6; d++) {
    const seg = s.slice(3 + 7 * d, 10 + 7 * d);
    const li = EAN_L.indexOf(seg), gi = EAN_G.indexOf(seg);
    if (li >= 0) { left.push(li); par.push('L'); }
    else if (gi >= 0) { left.push(gi); par.push('G'); }
    else return null;
  }
  const right = [];
  for (let d = 0; d < 6; d++) {
    const seg = s.slice(50 + 7 * d, 57 + 7 * d);
    const ri = EAN_R.indexOf(seg);
    if (ri < 0) return null;
    right.push(ri);
  }
  const first = EAN_PARITY.indexOf(par.join(''));
  if (first < 0) return null;
  const digits = [first].concat(left, right).join('');
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += (+digits[i]) * (i % 2 ? 3 : 1);
  if ((10 - sum % 10) % 10 !== +digits[12]) return null;
  return digits;
}

function cleanedRunsFromBinary(bin) {
  const raw = [];
  let cur = bin[0], len = 1;
  for (let x = 1; x < bin.length; x++) {
    if (bin[x] === cur) len++;
    else { raw.push({ v: cur, l: len }); cur = bin[x]; len = 1; }
  }
  raw.push({ v: cur, l: len });
  const out = [];
  for (const r of raw) {
    if (out.length && r.l < 2) { out[out.length - 1].l += r.l; continue; }
    if (out.length && out[out.length - 1].v === r.v) { out[out.length - 1].l += r.l; continue; }
    out.push({ v: r.v, l: r.l });
  }
  return out;
}

function decodeEAN13FromRuns(seq) {
  if (seq.length < 30) return null;
  const mods = [];
  let cumLen = 0, cumMod = 0;
  let w = seq[0];
  for (let i = 0; i < seq.length; i++) {
    if (w <= 0.2) return null;
    const n = Math.round(seq[i] / w);
    if (n < 1) return null;
    const v = i % 2 === 0 ? '1' : '0';
    for (let k = 0; k < n; k++) mods.push(v);
    cumLen += seq[i]; cumMod += n;
    w = cumLen / cumMod;
    if (cumMod === 95) return parseEAN13(mods.join(''));
    if (cumMod > 95) return null;
  }
  return null;
}

function decodeEAN13Row(bin) {
  const runs = cleanedRunsFromBinary(bin);
  for (let i = 0; i < runs.length; i++) {
    if (runs[i].v !== 1) continue;
    const seq = [];
    for (let j = i; j < runs.length && seq.length < 80; j++) seq.push(runs[j].l);
    const val = decodeEAN13FromRuns(seq);
    if (val) return val;
  }
  return null;
}

// Главный приём живого скана: строки полосы кадра усредняются в один
// одномерный сигнал, а по кадрам сигнал ещё и сглаживается (55/45).
// Шум камеры оседает, полосы остаются. Мгновенный и сглаженный сигналы
// проверяются с тремя порогами каждый
function decodeEAN13Profile(canvas, temporal) {
  const w = canvas.width, h = canvas.height;
  if (!w || !h || w < 100) return null;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const data = ctx.getImageData(0, 0, w, h).data;
  const BANDS = 6;
  const bandH = Math.floor(h / BANDS);
  for (let b = 0; b < BANDS; b++) {
    const y0 = b * bandH, y1 = Math.min(h, y0 + bandH);
    if (y1 - y0 < 4) continue;
    const prof = new Float32Array(w);
    for (let y = y0; y < y1; y++) {
      const off = y * w;
      for (let x = 0; x < w; x++)
        prof[x] += data[(off + x) * 4] * 77 + data[(off + x) * 4 + 1] * 151 + data[(off + x) * 4 + 2] * 28;
    }
    for (let x = 0; x < w; x++) prof[x] /= (y1 - y0) * 255;
    let blended = null;
    if (temporal && profAvgBand[b] && profAvgBand[b].length === w) {
      blended = new Float32Array(w);
      for (let x = 0; x < w; x++) blended[x] = prof[x] * 0.55 + profAvgBand[b][x] * 0.45;
    }
    profAvgBand[b] = blended || prof;
    const variants = blended ? [blended, prof] : [prof];
    for (const p of variants) {
      const hist = new Uint32Array(1024);
      for (let x = 0; x < w; x++) hist[Math.min(1023, Math.round(p[x]))]++;
      let p10 = 0, p90 = 1023, acc = 0;
      for (let v = 0; v < 1024; v++) { acc += hist[v]; if (acc >= w * 0.1) { p10 = v; break; } }
      acc = 0;
      for (let v = 0; v < 1024; v++) { acc += hist[v]; if (acc >= w * 0.9) { p90 = v; break; } }
      if (p90 - p10 < 55) continue;
      for (const frac of [0.35, 0.5, 0.65]) {
        const t = p10 + (p90 - p10) * frac;
        const bin = new Uint8Array(w);
        for (let x = 0; x < w; x++) bin[x] = p[x] < t ? 1 : 0;
        const val = decodeEAN13Row(bin);
        if (val) return val;
      }
    }
  }
  return null;
}

// Построчный резервный проход: каждая строка — свой порог по перцентилям
function decodeEAN13(canvas) {
  const w = canvas.width, h = canvas.height;
  if (!w || !h || w < 100) return null;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const data = ctx.getImageData(0, 0, w, h).data;
  const gray = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) gray[i] = (data[i * 4] * 77 + data[i * 4 + 1] * 151 + data[i * 4 + 2] * 28) >> 8;
  const step = Math.max(1, Math.floor(h / 220));
  const bin = new Uint8Array(w);
  for (let y = 0; y < h; y += step) {
    const off = y * w;
    const hist = new Uint32Array(256);
    for (let x = 0; x < w; x++) hist[gray[off + x]]++;
    let p10 = 0, p90 = 255, acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= w * 0.1) { p10 = v; break; } }
    acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= w * 0.9) { p90 = v; break; } }
    if (p90 - p10 < 55) continue;
    const t = (p10 + p90) / 2;
    for (let x = 0; x < w; x++) bin[x] = gray[off + x] < t ? 1 : 0;
    const val = decodeEAN13Row(bin);
    if (val) return val;
  }
  return null;
}

function toggleGymTorch() {
  const track = gymPassStream && gymPassStream.getVideoTracks()[0];
  if (!track) return;
  gymTorchOn = !gymTorchOn;
  try { track.applyConstraints({ advanced: [{ torch: gymTorchOn }] }); } catch (e) {}
}

// Пинок автофокуса: короткий импульс одиночной фокусировки возвращает
// камеру к поиску резкости, если непрерывный режим «заснул»
function nudgeFocus(track) {
  if (!track || !track.getCapabilities) return;
  let caps = null;
  try { caps = track.getCapabilities(); } catch (e) { return; }
  if (!caps || !caps.focusMode || !caps.focusMode.includes('single')) return;
  try { track.applyConstraints({ advanced: [{ focusMode: 'single' }] }).catch(() => {}); } catch (e) {}
  setTimeout(() => {
    try { track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {}); } catch (e) {}
  }, 400);
}

// --- Окно сканирования камерой ---
async function startGymPassScan() {
  closeGymPassViews();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Камера недоступна в этом браузере. Введи номер вручную из окна пропуска.');
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } }
    });
  } catch (e) {
    alert('Нет доступа к камере. Разреши камеру для этого сайта в настройках браузера.');
    return;
  }
  gymPassStream = stream;
  gymPassScanStop = false;
  gymTorchOn = false;
  profAvgBand.fill(null);

  const ov = document.createElement('div');
  ov.id = 'gym-pass-scan-overlay';
  ov.innerHTML = `
    <div class="gym-scan-top">Наведи код в рамку и держи ровно</div>
    <div class="gym-scan-frame"><div class="gym-scan-laser"></div></div>
    <div class="gym-scan-status" id="gym-scan-status">Включаем камеру…</div>
    <div class="gym-scan-actions" style="display:flex; flex-direction:column; gap:8px; margin-top:14px; width:100%;">
      <div style="display:flex; gap:8px;">
        <button class="gym-pass-btn" onclick="manualGymPassInput()" style="flex:1 1 0; margin:0; padding:14px 4px; background:#0a84ff; color:#fff; border:none; line-height:1.2;">Ввести вручную</button>
        <button class="gym-pass-btn" onclick="document.getElementById('gym-scan-photo').click()" style="flex:1 1 0; margin:0; padding:14px 4px; background:#0a84ff; color:#fff; border:none; line-height:1.2;">Фото кода</button>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="gym-pass-btn gym-pass-btn-dark" onclick="closeGymPassViews()" style="flex:1 1 0; margin:0; padding:14px 4px; border:none; line-height:1.2;">Отмена</button>
        <button class="gym-pass-btn gym-pass-btn-dark" id="gym-torch-btn" onclick="toggleGymTorch()" style="flex:1 1 0; margin:0; padding:14px 4px; border:none; line-height:1.2; visibility:hidden">Фонарик</button>
      </div>
    </div>


    <input id="gym-scan-photo" type="file" accept="image/*" capture="environment" style="display:none" onchange="gymPassPhoto(this)">`;
  document.body.appendChild(ov);

  const video = document.createElement('video');
  video.className = 'gym-scan-video';
  video.setAttribute('playsinline', '');
  video.muted = true;
  ov.prepend(video);
  try { video.srcObject = stream; await video.play(); } catch (e) {}

  const track = stream.getVideoTracks()[0];
  try {
    const caps = track && track.getCapabilities ? track.getCapabilities() : null;
    if (caps && caps.torch) { const tb = document.getElementById('gym-torch-btn'); if (tb) tb.style.visibility = ''; }
    if (caps && caps.focusMode && caps.focusMode.includes('continuous')) {
      track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
    }
  } catch (e) {}

  // Нативный распознаватель браузера, если он есть (Android Chrome):
  // добавляет скорость на повёрнутых кодах. На iPhone его нет — там
  // всё делает собственный декодер
  let detector = null;
  if ('BarcodeDetector' in window) {
    try {
      detector = new BarcodeDetector({ formats: ['ean_13','ean_8','upc_a','upc_e','code_39','code_128','itf','codabar','qr_code'] });
    } catch (e) { detector = null; }
  }
  const detectOn = async (source) => {
    if (!detector) return null;
    try {
      const found = await detector.detect(source);
      if (found && found.length) return found[0].rawValue;
    } catch (e) {}
    return null;
  };

  const zoneCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rotEanCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  const SCAN_HINT = 'Держи карточку на ~10 см, ровно и неподвижно: автофокусу нужен 1–2 секунды';

  // Свежие кадры: расписание через requestVideoFrameCallback синхронно
  // с конвейером камеры — декодер не тратит попытки на устаревший кадр
  const scheduleTick = (video.requestVideoFrameCallback
    ? () => { try { video.requestVideoFrameCallback(() => tick()); } catch (e) { setTimeout(tick, 100); } }
    : () => setTimeout(tick, 100));

  let frameNo = 0;
  let hintShown = false;
  let resShown = false;
  const tick = async () => {
    if (gymPassScanStop) return;
    if (video.readyState < 2) { scheduleTick(); return; }
    if (!resShown && video.videoWidth) {
      resShown = true;
      gymScanStatus('Ищем штрихкод…');
    }
    if (frameNo > 0 && frameNo % 20 === 0) nudgeFocus(track);
    const zone = drawVideoZone(video, zoneCtx);
    // Свой декодер — каждый кадр
    let value = decodeEAN13Profile(zone, true);
    if (!value && frameNo % 3 === 1) value = decodeEAN13(zone);
    if (!value && frameNo % 4 === 2) value = decodeEAN13(rotateCanvas90(zone, rotEanCtx));
    if (detector) {
      if (!value) value = await detectOn(zone);
      if (!value && frameNo % 6 === 5) value = await detectOn(video);
    }
    frameNo++;
    if (value) return finishGymScan(value);
    if (!hintShown && frameNo > 60) { hintShown = true; gymScanStatus(SCAN_HINT); }
    scheduleTick();
  };
  tick();
}

function stopGymPassScan() {
  gymPassScanStop = true;
  if (gymPassStream) {
    gymPassStream.getTracks().forEach(t => t.stop());
    gymPassStream = null;
  }
  profAvgBand.fill(null);
  const ov = document.getElementById('gym-pass-scan-overlay');
  if (ov) ov.remove();
}

function manualGymPassInput() {
  const v = prompt('Номер со штрихкода карточки:');
  if (!v || !v.trim()) return;
  saveGymPass(v.trim());
  persist();
  showGymPass(v.trim());
}

// Запасной путь: фото из системной камеры — честный автофокус и экспозиция
async function gymPassPhoto(input) {
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;
  gymScanStatus('Разбираем фото…');
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = async () => {
    try {
      const maxSide = 1600;
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const cx = c.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      if (gymPassScanStop) return;

      if ('BarcodeDetector' in window) {
        try {
          const det = new BarcodeDetector({ formats: ['ean_13','ean_8','upc_a','upc_e','code_39','code_128','itf','codabar','qr_code'] });
          const found = await det.detect(c);
          if (found && found.length) return finishGymScan(found[0].rawValue);
        } catch (e) {}
      }

      let own = decodeEAN13Profile(c, false);
      if (!own) own = decodeEAN13(c);
      if (own) return finishGymScan(own);
      for (const ang of [-20, -10, 10, 20]) {
        if (gymPassScanStop) return;
        own = decodeEAN13(rotateCanvasAngle(c, ang));
        if (own) return finishGymScan(own);
      }
      // Фото берётся собственным декодером и нативным детектором.
      // Сообщаем об ошибке мягко: чаще всего код просто не попал в кадр
      gymScanStatus('На фото не видно кода — сними ближе, без бликов, или введи вручную');
    } catch (e) {
      gymScanStatus('Не удалось разобрать фото — попробуй ещё раз');
    }
  };
  img.onerror = () => { URL.revokeObjectURL(url); gymScanStatus('Не удалось открыть фото'); };
  img.src = url;
}

// ============ SETTINGS, IMPORT/EXPORT ============
function openSettings() {
  openModal(`
    <style>
      .set-row { display:flex; align-items:center; justify-content:space-between; padding:14px 2px; border-bottom:1px solid var(--border); cursor:pointer; font-size:16px; }
      .set-row:active { opacity:.6; }
      .ios-switch { position:relative; width:51px; height:31px; border-radius:16px; background:#39393d; transition:background .2s ease; flex-shrink:0; }
      .ios-switch::after { content:''; position:absolute; top:2px; left:2px; width:27px; height:27px; border-radius:50%; background:#fff; transition:transform .2s ease; box-shadow:0 2px 4px rgba(0,0,0,.4); }
      .ios-switch.on { background:#34c759; }
      .ios-switch.on::after { transform:translateX(20px); }
    </style>
    <div class="set-row" onclick="toggleHaptic()">
      <span>Виброотклик</span>
      <span id="haptic-switch" class="ios-switch ${isHapticOn() ? 'on' : ''}"></span>
    </div>
    <button class="secondary" onclick="openImportFromText()">Импорт из текста (дневник)</button>
    <button class="secondary" onclick="exportData()">Экспорт в JSON</button>
    <button class="secondary" onclick="document.getElementById('imp-file').click()">Импорт из JSON</button>
    <input id="imp-file" type="file" accept=".json,application/json" style="display:none" onchange="importData(this)">
    <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
    <p class="muted">Всего тренировок: ${state.trainings.length}</p>
    <p class="muted">Аккаунт: ${escapeHtml(currentUser ? currentUser.email : '—')}</p>
    <button class="secondary" onclick="signOut()">Выйти из аккаунта</button>
    <button class="secondary danger" onclick="clearAll()">Удалить все данные</button>
    <div class="modal-actions"><button onclick="closeModal()">Закрыть</button></div>
  `);
}
function exportData() {
  const blob = new Blob([JSON.stringify({ trainings: state.trainings, version: 1 }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `skfit-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url);
}
function importData(input) {
  const f = input.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result); if (!data.trainings) throw new Error('нет поля trainings');
      showConfirm('Заменить текущие данные?', { danger: true }).then(ok => {
        if (!ok) return;
        tombstoneMissing(data.trainings);
        state.trainings = data.trainings; persist(); closeModal(); render();
        alert('Импортировано тренировок: ' + state.trainings.length);
      });
    } catch (err) { alert('Ошибка: ' + err.message); }
  };
  reader.readAsText(f);
}
function clearAll() {
  showConfirm('Удалить ВСЕ данные? Необратимо.', { danger: true }).then(ok => {
    if (!ok) return;
    state.tombstones = state.tombstones || [];
    for (const t of state.trainings) if (!state.tombstones.includes(t.id)) state.tombstones.push(t.id);
    haptic([20, 60, 20]);
    state.trainings = []; persist(); closeModal(); goHome();
  });
}

function openImportFromText() {
  openModal(`
    <h2>Импорт из текста</h2>
    <p class="muted" style="font-size:13px">Вставь свой дневник в формате:<br><code style="font-size:11px;color:#aaa">14.10 вес - 86,4<br><br>Грудь-бицепс<br>Жим лежа 40/60/60/60*8</code></p>
    <form onsubmit="event.preventDefault(); doImportFromText();">
      <textarea id="import-text" style="width:100%;height:200px;background:var(--bg-3);color:var(--fg);border:none;border-radius:10px;padding:12px;font-family:monospace;font-size:13px" placeholder="Вставь сюда..."></textarea>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Импортировать</button>
      </div>
    </form>
  `);
}
function doImportFromText() {
  const text = $('#import-text').value; const parsed = parseTrainingText(text);
  if (!parsed.length) { alert('Не удалось распознать тренировки'); return; }
  showConfirm(`Найдено ${parsed.length} тренировок. Добавить их к текущим?`).then(ok => {
    if (!ok) return;
    state.trainings.push(...parsed); persist(); closeModal(); render(); alert(`Добавлено тренировок: ${parsed.length}`);
  });
}

function parseTrainingText(text) {
  const trainings = []; const lines = text.split('\n').map(l => l.trim()); let i = 0; const year = new Date().getFullYear();
  while (i < lines.length) {
    const line = lines[i]; const m = line.match(/^(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?\s+вес\s*[-–]\s*([\d,\.]+)/i);
    if (!m) { i++; continue; }
    const [, day, month, yr, wStr] = m;
    const y = yr ? (yr.length === 2 ? 2000 + +yr : +yr) : year;
    const date = `${y}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    const bodyWeight = parseFloat(wStr.replace(',', '.')); i++;
    while (i < lines.length && !lines[i]) i++;
    if (i >= lines.length) break;
    const title = lines[i]; i++;
    const exercises = [];
    while (i < lines.length) {
      const L = lines[i]; if (!L) { i++; continue; }
      if (/^\d{1,2}\.\d{1,2}.*вес\s*[-–]/i.test(L)) break;
      const ex = parseExerciseLine(L); if (ex) exercises.push(ex); i++;
    }
    trainings.push({ id: uid(), date, bodyWeight, title: formatTitle(title), exercises });
  }
  return trainings;
}

function parseExerciseLine(line) {
  let m = line.match(/^Бег\s+([\d\/]+)/i);
  if (m) {
    const dists = m[1].split('/').map(d => parseInt(d)).filter(d => d);
    return { id: uid(), name: 'Бег', sets: dists.map(d => ({ id: uid(), weight: null, reps: null, distance: d, notes: null })) };
  }
  m = line.match(/^(.+?)\s+([\d,\.\/]+)\*([\d\/]+)(?:\s+(.+))?$/);
  if (m) {
    const name = m[1].trim(); const weights = m[2].split('/').map(w => parseFloat(w.replace(',', '.'))).filter(w => !isNaN(w)); const reps = m[3].split('/').map(r => parseInt(r)).filter(r => !isNaN(r)); const sets = [];
    if (weights.length === reps.length) { for (let k = 0; k < weights.length; k++) sets.push({ id: uid(), weight: weights[k], reps: reps[k], distance: null, notes: null }); } 
    else if (reps.length === 1) { for (const w of weights) sets.push({ id: uid(), weight: w, reps: reps[0], distance: null, notes: null }); } 
    else { return null; }
    return { id: uid(), name, sets };
  }
  m = line.match(/^(.+?)\s+(\d+)\/(\d+)(?:\s+(.+))?$/);
  if (m) {
    return { id: uid(), name: m[1].trim(), sets: [ { id: uid(), weight: null, reps: parseInt(m[2]), distance: null, notes: null }, { id: uid(), weight: null, reps: parseInt(m[3]), distance: null, notes: null } ] };
  }
  m = line.match(/^(.+?)\s+\/\*\d*$/);
  if (m) return { id: uid(), name: m[1].trim(), sets: [] };
  if (/^[А-Яа-яЁёA-Za-z0-9\s\-]+$/.test(line) && line.length < 60) return { id: uid(), name: line.trim(), sets: [] };
  return null;
}

// ============ INIT ============
initGestures();
initAuth();
restoreTimer();

// Перерисовка календаря при повороте экрана: iOS Safari не пересчитывает
// размер ячеек с aspect-ratio внутри грида при смене ориентации —
// календарь остаётся растянутым, пока месяц не перелистнут (полный render).
// При изменении ширины окна пересоздаём только карточку календаря:
// прокрутка и остальной экран не трогаются
let lastWindowW = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth === lastWindowW) return; // изменение только высоты — это панель URL, не поворот
  lastWindowW = window.innerWidth;
  if (state.view !== 'home') return;
  const card = document.getElementById('calendar-card');
  if (card) card.outerHTML = getHeatmap();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (state.timer.deadline) renderTimer();
    if (currentUser) syncFromCloud(); // подтягиваем облако при возврате в приложение
  }
});

// Интернет вернулся — сразу догружаем накопленные офлайн-изменения
window.addEventListener('online', () => { if (currentUser) syncFromCloud(); });

render();
