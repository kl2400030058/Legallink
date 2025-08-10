
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactUsPage() {
    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Contact Us</CardTitle>
                    <CardDescription>We'd love to hear from you. Here's how you can reach us.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-start gap-4">
                        <Mail className="h-6 w-6 mt-1 text-primary" />
                        <div>
                            <h3 className="font-semibold">Email</h3>
                            <p className="text-muted-foreground">For general inquiries, please email us at:</p>
                            <a href="mailto:support@legallink.ai" className="text-primary hover:underline">support@legallink.ai</a>
                        </div>
                    </div>
                     <div className="flex items-start gap-4">
                        <Phone className="h-6 w-6 mt-1 text-primary" />
                        <div>
                            <h3 className="font-semibold">Phone</h3>
                            <p className="text-muted-foreground">Our support team is available from 9 AM to 6 PM IST, Monday to Friday.</p>
                            <p>+91 (123) 456-7890</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-4">
                        <MapPin className="h-6 w-6 mt-1 text-primary" />
                        <div>
                            <h3 className="font-semibold">Office Address</h3>
                            <p className="text-muted-foreground">Legal-Link AI Headquarters</p>
                            <p>123 Justice Avenue, Innovation Park</p>
                            <p>New Delhi, 110001, India</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
