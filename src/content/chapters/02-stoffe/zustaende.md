# Fest, flüssig, gasförmig

Moleküle halten nicht nur in sich zusammen, sondern ziehen auch einander an, viel schwächer. Ob ein Stoff fest, flüssig oder gasförmig ist, entscheidet nur, wie stark sich seine Teilchen bewegen. Es sind in jedem [[Aggregatzustand]] dieselben Teilchen: Eis, Wasser und Wasserdampf bestehen alle aus H₂O-Molekülen.

Im Festkörper schwingen die Teilchen an festen Plätzen. Wird es wärmer, schwingen sie heftiger, bis sie ihre Plätze verlassen. In der Flüssigkeit bleiben sie dicht beisammen, gleiten aber aneinander vorbei. Noch wärmer reissen sie sich ganz los und fliegen als Gas frei durch den Raum, bis sie auf ein anderes Teilchen treffen. Die Simulation zeigt Atome, die sich schwach anziehen, wie die des Edelgases Argon.

::: physik
Es ist ein Wettstreit. Die Anziehung bindet zwei Teilchen mit der Energie $\varepsilon$, die Bewegung bringt im Mittel die [[Wärmeenergie]] $k_B T$ auf. $T$ ist die Temperatur in Kelvin, $k_B = 1{,}381 \times 10^{-23}\,\mathrm{J/K}$ die [[Boltzmann-Konstante]]. Bei Zimmertemperatur ist $k_B T = 0{,}025\,\mathrm{eV}$. Die Simulation rechnet mit dem Lennard-Jones-Potential für zwei Teilchen im Abstand $r$:

$$V(r) = 4\varepsilon\left[\left(\frac{\sigma}{r}\right)^{12} - \left(\frac{\sigma}{r}\right)^{6}\right]$$

Der erste Term stösst auf kurze Distanz ab, der zweite zieht an. Für Argon ist $\varepsilon = 0{,}0104\,\mathrm{eV}$ und $\sigma = 340\,\mathrm{pm}$, am tiefsten ist das Potential bei 382 pm. Ist $k_B T$ klein gegen $\varepsilon$, bleibt das Gitter stehen.
:::

::: modell
Die Simulation ist zweidimensional und hat 300 Teilchen. Die Temperaturskala ist nicht geeicht: Der Regler nennt nur die Wärmeenergie im Verhältnis zur Bindungsenergie zweier Teilchen.
:::

::: experiment
Schiebe den Regler langsam von kalt nach heiss. Achte auf die Anzeige «Zustand» und auf die Zahl der nahen Nachbarn. Kühle danach wieder ab und beobachte, wie sich das Gitter neu bildet.
:::
