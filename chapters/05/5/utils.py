import os
import sys

# text_clean and text_block come from this book's toolkit.py, two folders up.
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from toolkit import text_clean, text_block


def caesar(text, key, decrypt=False, LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'):
    """Caesar cipher: ciphertext in uppercase blocks of 5, plaintext in lowercase.
    The deciphering branch is the exercise in Programming the Caesar Cipher."""
    cleaned_text = text_clean(text, LETTERS)
    final_text = ''
    if decrypt:
        # decipher code goes here
        return final_text.lower()
    else:
        for character in cleaned_text:
            number = LETTERS.find(character)
            final_text += LETTERS[(number + key) % len(LETTERS)]
        return text_block(final_text)
