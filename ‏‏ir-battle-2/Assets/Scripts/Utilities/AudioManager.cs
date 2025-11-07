using UnityEngine;
using System.Collections.Generic;

namespace IRBattle.Utilities
{
    /// <summary>
    /// Manages all audio in the game
    /// </summary>
    public class AudioManager : MonoBehaviour
    {
        public static AudioManager Instance { get; private set; }

        [System.Serializable]
        public class Sound
        {
            public string name;
            public AudioClip clip;
            [Range(0f, 1f)] public float volume = 1f;
            [Range(0.1f, 3f)] public float pitch = 1f;
            public bool loop = false;
            [HideInInspector] public AudioSource source;
        }

        [Header("Music")]
        [SerializeField] private Sound[] musicTracks;

        [Header("Sound Effects")]
        [SerializeField] private Sound[] soundEffects;

        [Header("Settings")]
        [SerializeField] private float masterVolume = 1f;
        [SerializeField] private float musicVolume = 0.7f;
        [SerializeField] private float sfxVolume = 1f;

        private Dictionary<string, Sound> soundDictionary;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);

            InitializeAudio();
        }

        private void InitializeAudio()
        {
            soundDictionary = new Dictionary<string, Sound>();

            // Initialize music
            foreach (Sound music in musicTracks)
            {
                music.source = gameObject.AddComponent<AudioSource>();
                music.source.clip = music.clip;
                music.source.volume = music.volume * musicVolume * masterVolume;
                music.source.pitch = music.pitch;
                music.source.loop = music.loop;

                soundDictionary[music.name] = music;
            }

            // Initialize SFX
            foreach (Sound sfx in soundEffects)
            {
                sfx.source = gameObject.AddComponent<AudioSource>();
                sfx.source.clip = sfx.clip;
                sfx.source.volume = sfx.volume * sfxVolume * masterVolume;
                sfx.source.pitch = sfx.pitch;
                sfx.source.loop = sfx.loop;

                soundDictionary[sfx.name] = sfx;
            }
        }

        public void PlaySound(string soundName)
        {
            if (soundDictionary.TryGetValue(soundName, out Sound sound))
            {
                sound.source.Play();
            }
            else
            {
                Debug.LogWarning($"Sound {soundName} not found!");
            }
        }

        public void StopSound(string soundName)
        {
            if (soundDictionary.TryGetValue(soundName, out Sound sound))
            {
                sound.source.Stop();
            }
        }

        public void PlayMusic(string musicName)
        {
            // Stop all music first
            foreach (Sound music in musicTracks)
            {
                if (music.source.isPlaying)
                    music.source.Stop();
            }

            // Play requested music
            PlaySound(musicName);
        }

        public void SetMasterVolume(float volume)
        {
            masterVolume = Mathf.Clamp01(volume);
            UpdateAllVolumes();
        }

        public void SetMusicVolume(float volume)
        {
            musicVolume = Mathf.Clamp01(volume);
            UpdateMusicVolumes();
        }

        public void SetSFXVolume(float volume)
        {
            sfxVolume = Mathf.Clamp01(volume);
            UpdateSFXVolumes();
        }

        private void UpdateAllVolumes()
        {
            UpdateMusicVolumes();
            UpdateSFXVolumes();
        }

        private void UpdateMusicVolumes()
        {
            foreach (Sound music in musicTracks)
            {
                if (music.source != null)
                    music.source.volume = music.volume * musicVolume * masterVolume;
            }
        }

        private void UpdateSFXVolumes()
        {
            foreach (Sound sfx in soundEffects)
            {
                if (sfx.source != null)
                    sfx.source.volume = sfx.volume * sfxVolume * masterVolume;
            }
        }
    }
}
