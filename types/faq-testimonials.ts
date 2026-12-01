/** Display shapes for the homepage FAQ and testimonial sections. */

export interface FAQItem {
    id: string;
    question: string;
    answer: string;
    category: string;
}

export interface TestimonialItem {
    id: string;
    name: string;
    position?: string;
    company?: string;
    testimonial: string;
    image?: string;
    rating: number;
    program: string;
    featured: boolean;
}
