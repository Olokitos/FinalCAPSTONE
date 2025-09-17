<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function send(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email',
            'message' => 'required|string|max:5000',
        ]);

        $toAddress = config('mail.from.address') ?: 'ReStyle@gmail.com';
        $toName = config('mail.from.name') ?: 'Restyle Support';

        Mail::raw(
            "Contact message from {$validated['name']} ({$validated['email']}):\n\n{$validated['message']}",
            function ($mail) use ($toAddress, $toName) {
                $mail->to($toAddress, $toName)
                    ->subject('New Contact Message - Restyle');
            }
        );

        return response()->json(['success' => true, 'message' => 'Message sent successfully.']);
    }
}





