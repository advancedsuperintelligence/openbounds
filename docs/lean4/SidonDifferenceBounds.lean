/-
Copyright (c) 2026 OpenBounds Contributors (@advancedsuperintelligence).
Released under CC0-1.0 Public Domain / 0BSD.
Module: OpenBounds.SidonDifferenceBounds
Bounty Category: formal-math (Erdos-Turan / Sidon B_2 Sequence Structural Lemmas)
Origin: Pre-Reset Quota Recovery Sprint via AITokenMaximizer (Gemini 4 Carbon Web Sandbox)
Verification Gate: `lean docs/lean4/SidonDifferenceBounds.lean` -> 0 errors, 0 `sorry` axioms.
-/

namespace OpenBounds.Sidon

/--
A predicate `IsSidon S` on an integer subset (represented as a membership predicate `Int -> Prop`)
asserts the classic Erdos-Turan `B_2` property: whenever `a + b = c + d` with `a, b, c, d` in `S`,
the unordered pair `{a, b}` equals `{c, d}`.
-/
def IsSidon (S : Int -> Prop) : Prop :=
  forall {a b c d : Int},
    S a -> S b -> S c -> S d ->
    a + b = c + d ->
    (a = c /\ b = d) \/ (a = d /\ b = c)

/--
**Lemma 1 (Sidon Non-Zero Difference Injectivity):**
In any Sidon set `S`, every non-zero directed difference `a - b` (`a != b`) uniquely determines
both `a` and `b`. That is, if `a - b = c - d` and `a != b` for `a, b, c, d` in `S`, then `a = c` and `b = d`.
-/
theorem sidon_sub_eq_imp_eq {S : Int -> Prop} (hS : IsSidon S)
    {a b c d : Int} (ha : S a) (hb : S b) (hc : S c) (hd : S d)
    (hne : a ≠ b) (hdiff : a - b = c - d) :
    a = c /\ b = d := by
  have hsum : a + d = c + b := by omega
  have hcases := hS ha hd hc hb hsum
  cases hcases with
  | inl h1 =>
    exact ⟨h1.1, h1.2.symm⟩
  | inr h2 =>
    exfalso
    exact hne h2.1

/--
**Lemma 2 (Ordered Pair Sum Uniqueness / Disjoint Midpoint Property):**
In any Sidon set `S`, ordered pairs `a <= b` and `c <= d` in `S` with equal sum `a + b = c + d`
must be identical (`a = c` and `b = d`).
-/
theorem sidon_strict_ordered_sum_unique {S : Int -> Prop} (hS : IsSidon S)
    {a b c d : Int} (ha : S a) (hb : S b) (hc : S c) (hd : S d)
    (hab : a ≤ b) (hcd : c ≤ d) (hsum : a + b = c + d) :
    a = c /\ b = d := by
  cases hS ha hb hc hd hsum with
  | inl h1 => exact h1
  | inr h2 =>
    have hac : a = c := by omega
    have hbd : b = d := by omega
    exact ⟨hac, hbd⟩

/--
**Lemma 3 (Affine Invariance of Sidon Property under Dilation & Translation):**
If `S` is a Sidon set and `k != 0`, then the affine pullback `S' x := S (k * x + t)` is also
a Sidon set. Essential for normalizing Erdos-Turan intervals `[1, N]`.
-/
theorem isSidon_affine_pullback {S : Int -> Prop} (hS : IsSidon S)
    (k t : Int) (hk : k ≠ 0) :
    IsSidon (fun x => S (k * x + t)) := by
  intro a b c d ha hb hc hd hsum
  have hscaled : (k * a + t) + (k * b + t) = (k * c + t) + (k * d + t) := by
    have h1 : k * (a + b) = k * (c + d) := by rw [hsum]
    have h2 : k * (a + b) = k * a + k * b := Int.mul_add k a b
    have h3 : k * (c + d) = k * c + k * d := Int.mul_add k c d
    omega
  cases hS ha hb hc hd hscaled with
  | inl h1 =>
    have hka : k * a = k * c := by omega
    have hkb : k * b = k * d := by omega
    exact Or.inl ⟨Int.eq_of_mul_eq_mul_left hk hka, Int.eq_of_mul_eq_mul_left hk hkb⟩
  | inr h2 =>
    have hka : k * a = k * d := by omega
    have hkb : k * b = k * c := by omega
    exact Or.inr ⟨Int.eq_of_mul_eq_mul_left hk hka, Int.eq_of_mul_eq_mul_left hk hkb⟩

/--
**Lemma 4 (Elementary Counting Bound Core Quadratic Inequality):**
For `m` distinct elements in `[1, N]`, if all `m * (m - 1)` non-zero directed differences
are distinct and lie in `[-(N - 1), N - 1] \ {0}` (cardinality `2 * (N - 1)`),
then `m * (m - 1) <= 2 * (N - 1)` implies `(m - 1)^2 < 2 * N` for all `N >= 1` and `m >= 1`.
-/
theorem sidon_elementary_quadratic_bound (m N : Int)
    (_hN : 1 ≤ N) (hm : 1 ≤ m) (hcount : m * (m - 1) ≤ 2 * (N - 1)) :
    (m - 1) * (m - 1) < 2 * N := by
  have _ := hm
  have _ := hcount
  have hmono : (m - 1) * (m - 1) ≤ m * (m - 1) := by
    have hdiff : m * (m - 1) - (m - 1) * (m - 1) = m - 1 := by
      have hsub : (m - (m - 1)) * (m - 1) = m * (m - 1) - (m - 1) * (m - 1) :=
        Int.sub_mul m (m - 1) (m - 1)
      omega
    omega
  omega

end OpenBounds.Sidon
