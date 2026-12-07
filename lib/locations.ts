/**
 * Ingla School's branches. One list feeds the contact page and the
 * LocalBusiness structured data in app/layout.tsx, so the name, address,
 * phone and hours Google reads always match what visitors see.
 */
export interface Location {
    /** Stable id, used in the structured data's @id. */
    id: string
    name: string
    badge: string
    /** Street address without the city, as in Google Business Profile. */
    street: string
    address: string
    email: string
    hours: string
    opens: string
    closes: string
    mapQuery: string
    schools: { name: string; phone: string }[]
}

export const LOCATIONS: Location[] = [
    {
        id: 'tbilisi',
        name: 'Grand Hayat Residence',
        badge: 'Tbilisi prospekti',
        street: 'Tbilisi pr., Grand Hayat Residence',
        address: 'Tbilisi pr., Grand Hayat Residence, Bakı, Azərbaycan',
        email: 'info@inglaschool.com',
        hours: '09:00 – 21:00',
        opens: '09:00',
        closes: '21:00',
        mapQuery: 'Grand+Hayat+Residence+Tbilisi+prospekti+Baku',
        schools: [
            { name: 'Ingla School Baku', phone: '010 310 71 17' },
            { name: 'Ingla Kids and Preschool', phone: '010 310 51 15' },
        ],
    },
    {
        id: 'zahid-xelilov',
        name: 'Zahid Xəlilov 59a',
        badge: 'Zahid Xəlilov',
        street: 'Zahid Xəlilov küç. 59a',
        address: 'Zahid Xəlilov küç. 59a, Bakı, Azərbaycan',
        email: 'info@inglaschool.com',
        hours: '09:00 – 21:00',
        opens: '09:00',
        closes: '21:00',
        mapQuery: 'Zahid+Xelilov+59a+Baku',
        schools: [
            { name: 'Ingla School Baku', phone: '010 310 61 16' },
            { name: 'Ingla International', phone: '010 310 41 14' },
        ],
    },
]

/** "010 310 71 17" → "+994103107117" */
export function internationalPhone(local: string): string {
    return `+994${local.replace(/\D/g, '').replace(/^0/, '')}`
}

export function mapUrl(location: Location): string {
    return `https://maps.google.com/?q=${location.mapQuery}`
}
