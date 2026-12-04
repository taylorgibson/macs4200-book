"""
toolkit.py: helper functions shared by the textbook's notebooks.

The book's pages use these to build their examples. They all follow the same
conventions:
  - encrypting returns uppercase ciphertext in blocks of 5 letters
  - decrypting returns lowercase plaintext with no spaces
  - LETTERS is an optional argument, so the same function works for any alphabet

Use them in a notebook with, for example:
    import sys
    sys.path.insert(0, '../../')
    from toolkit import letter_frequency, xor

Functions you write yourself in this course
-------------------------------------------
Some of the functions the book's pages use are ones that students in MA/CS 4200 write
themselves (text_clean, caesar, affine, vigenere, rsa, ...). Their code is not in this
public file. The pages still show what these functions return, because each page keeps
its outputs. If you re-run a page without them, calling one raises an error that tells
you which function to write. Write your own version and the page runs again.

(For the book's author: put the private toolkit_solutions.py next to this file, or in
the folder named by the MACS4200_SOLUTIONS environment variable, and every page runs.)
"""

import os
import sys
from math import gcd as _gcd

LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

# English letter frequencies, A to Z (Wikipedia's rounded values)
ENGLISH_FREQUENCIES = [0.082, 0.015, 0.028, 0.043, 0.127, 0.022, 0.02, 0.061, 0.07,
                       0.0015, 0.0077, 0.04, 0.024, 0.067, 0.075, 0.019, 0.00095, 0.06,
                       0.063, 0.091, 0.028, 0.0098, 0.024, 0.0015, 0.02, 0.00074]


# ---------------------------------------------------------------- number theory
def egcd(a, b):
    """
    Extended Euclidean Algorithm. Returns (g, x, y) with g = gcd(a, b) and
    a*x + b*y = g.
    """
    if a == 0:
        return (b, 0, 1)
    g, y, x = egcd(b % a, a)
    return (g, x - (b // a) * y, y)


def mod_inverse(e, n):
    """The multiplicative inverse of e mod n, or False if it doesn't exist."""
    g, x, _ = egcd(e % n, n)    # reduce first so negative e (like a negative determinant) works
    if g != 1:
        return False
    return x % n


def eea(k, m):
    """The multiplicative inverse of k mod m; raises ValueError if it doesn't exist."""
    inverse = mod_inverse(k, m)
    if inverse is False:
        raise ValueError(f"Modular inverse does not exist for k = {k} and m = {m} (gcd = {_gcd(k, m)}).")
    return inverse


def phi(n):
    """Euler's totient: how many integers from 1 to n share no factor with n."""
    count = 0
    for i in range(1, n + 1):
        if _gcd(i, n) == 1:
            count += 1
    return count


# ---------------------------------------------------------------- statistics
def letter_count(text, LETTERS=LETTERS):
    """A list of how many times each letter of LETTERS appears in text (case ignored)."""
    text = text.upper()
    return [text.count(char) for char in LETTERS]


def letter_frequency(text, LETTERS=LETTERS):
    """A list of the proportion of text made up by each letter of LETTERS."""
    counts = letter_count(text, LETTERS)
    total = sum(counts)
    if total == 0:
        return [0 for _ in LETTERS]
    return [count / total for count in counts]


def text_splitter(text, key_length, LETTERS=LETTERS):
    """Split text into key_length groups: group i holds every key_length-th letter starting at i."""
    cleaned_text = text_clean(text, LETTERS)
    return [cleaned_text[i::key_length] for i in range(key_length)]


# ---------------------------------------------------------------- binary
def char_to_binary(char):
    """The 8-bit ASCII binary string for one character, e.g. 'A' -> '01000001'."""
    return f"{ord(char):08b}"


def text_to_binary(text):
    """The 8-bit ASCII binary string for a whole message."""
    return ''.join(char_to_binary(char) for char in text)


def binary_to_text(binary):
    """Turn a string of 8-bit ASCII codes back into text."""
    return ''.join(chr(int(binary[i:i + 8], 2)) for i in range(0, len(binary), 8))


def integer_to_text(number):
    """Turn an integer back into text, reading its bits as 8-bit ASCII codes."""
    bits = format(number, 'b')
    bits = bits.zfill(-(-len(bits) // 8) * 8)
    return binary_to_text(bits)


def xor(binary1, binary2):
    """XOR two equal-length strings of 0's and 1's."""
    return ''.join('0' if a == b else '1' for a, b in zip(binary1, binary2))


# ---------------------------------------------------------------- functions students write
STUDENT_FUNCTIONS = [
    'text_clean', 'text_block', 'gcd', 'caesar', 'affine', 'vigenere', 'autokey',
    'otp_keygen', 'otp_vigenere', 'chi_squared', 'ioc', 'text_to_integer',
    'get_bit', 'set_bit', 'clear_bit', 'toggle_bit', 'lfsr', 'lfsr8',
    'kidrsa_keygen', 'kidrsa', 'rsa_keygen', 'rsa',
]


def _write_your_own(name):
    def missing(*args, **kwargs):
        raise NotImplementedError(
            f"{name}() is one of the functions you write yourself in this course, so its code "
            f"isn't in the book's public toolkit. Define your own {name}() in this notebook "
            f"(after the import line) and run the cell again."
        )
    missing.__name__ = name
    return missing


def _load_solutions():
    folder = os.environ.get('MACS4200_SOLUTIONS')
    if folder and folder not in sys.path:
        sys.path.insert(0, folder)
    here = os.path.dirname(os.path.abspath(__file__))
    if here not in sys.path:
        sys.path.append(here)
    try:
        import toolkit_solutions
    except ImportError:
        return None
    return toolkit_solutions


_solutions = _load_solutions()
for _name in STUDENT_FUNCTIONS:
    globals()[_name] = getattr(_solutions, _name) if _solutions else _write_your_own(_name)
del _name
