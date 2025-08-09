
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

export const VictimDetailsForm: React.FC = () => {
  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Tell us about your issue</CardTitle>
        <CardDescription>
          Please provide the details below. This information will help a legal professional understand your situation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Your Information */}
          <div className="flex flex-col space-y-2">
            <Label htmlFor="your-info" className="font-semibold">
              Your Full Name and Contact
            </Label>
            <Input
              type="text"
              id="your-info"
              placeholder="e.g. John Doe, john.doe@email.com"
            />
          </div>

          {/* The Other Party */}
          <div className="flex flex-col space-y-2">
            <Label htmlFor="other-party" className="font-semibold">
              Name of the Other Person or Company
            </Label>
            <Input
              type="text"
              id="other-party"
              placeholder="e.g. Jane Smith or 'ABC Corp'"
            />
          </div>

          {/* What Happened? */}
          <div className="col-span-1 md:col-span-2 flex flex-col space-y-2">
            <Label htmlFor="incident-description" className="font-semibold">
              What Happened? (A brief, factual story)
            </Label>
            <Textarea
              id="incident-description"
              rows={5}
              placeholder="e.g. On Jan 1st, 2024, I purchased a defective product from ABC Corp and have not received a refund despite multiple emails."
            />
          </div>

          {/* Date of Incident */}
          <div className="flex flex-col space-y-2">
            <Label htmlFor="incident-date" className="font-semibold">
              Date of Incident
            </Label>
            <Input
              type="date"
              id="incident-date"
            />
          </div>

          {/* What do you want to happen? */}
          <div className="flex flex-col space-y-2">
            <Label htmlFor="desired-outcome" className="font-semibold">
              What is your desired outcome?
            </Label>
            <Input
              type="text"
              id="desired-outcome"
              placeholder="e.g. 'I want a full refund' or 'I want them to stop contacting me'"
            />
          </div>
          
          {/* Evidence & Documents */}
          <div className="col-span-1 md:col-span-2 flex flex-col space-y-2">
            <Label htmlFor="evidence-docs" className="font-semibold">
              Evidence & Documents (Attach files here)
            </Label>
            <Input
              type="file"
              id="evidence-docs"
              multiple
            />
          </div>

          {/* Submit Button */}
          <div className="col-span-1 md:col-span-2 mt-4">
            <Button
              type="submit"
              className="w-full"
              size="lg"
            >
              Submit My Case Details
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default VictimDetailsForm;
